/**
 * Asaas — cliente, cobrança com fatura hospedada (a cliente escolhe Pix, cartão de crédito ou débito), consulta,
 * exclusão e conferência do aviso (webhook).
 *
 * Contratos lidos na documentação oficial do Asaas (docs.asaas.com):
 *  - Autenticação: cabeçalho `access_token` com a chave da API (não é "Bearer") e `User-Agent` identificando o app.
 *    Sandbox: https://api-sandbox.asaas.com/v3 ($aact_hmlg_…)  |  Produção: https://api.asaas.com/v3 ($aact_prod_…).
 *  - POST /v3/customers (name e cpfCnpj obrigatórios); GET /v3/customers?cpfCnpj=… para reaproveitar.
 *  - POST /v3/payments com billingType UNDEFINED: a cliente escolhe a forma na fatura (`invoiceUrl`). Na fatura de uma
 *    cobrança CREDIT_CARD ou UNDEFINED a opção de cartão de débito também aparece.
 *  - GET /v3/payments/{id} e GET /v3/payments?externalReference=…; DELETE /v3/payments/{id}.
 *  - Webhook: o Asaas NÃO assina o corpo; ele repete o `authToken` que você cadastrou no cabeçalho `asaas-access-token`.
 *    Por isso, depois de conferir o token, o pagamento é sempre consultado de novo na API (nunca se confia no corpo).
 *
 * Não confirmado nas páginas lidas (depende da sua conta): se a fatura mostra boleto, e se a cliente pode parcelar
 * uma cobrança avulsa no cartão. Não testado contra a conta real do Asaas neste ambiente (só contra simulador).
 */
import { requisitar } from './http.js';
import { deCentavos, texto, digitos } from './util.js';
import { sha256Hex, textosIguais } from './cripto.js';

const USER_AGENT = 'DelasPraElas/3.0 (loja de brechó; Cloudflare Workers)';
// Só caracteres seguros para ir no caminho da URL; o formato exato do id é do Asaas e pode mudar.
const ID_PAGAMENTO = /^[A-Za-z0-9_-]{4,80}$/;
const ID_CLIENTE = /^[A-Za-z0-9_-]{4,80}$/;
const HOSTS_DA_FATURA = new Set(['asaas.com', 'www.asaas.com', 'sandbox.asaas.com']);

const BASES = { sandbox: 'https://api-sandbox.asaas.com/v3', producao: 'https://api.asaas.com/v3' };

function baseUrl(ctx, creds) {
  const urls = ctx.urls || {};
  if (creds.ambiente === 'producao') return urls.asaasProducao || BASES.producao;
  return urls.asaasSandbox || BASES.sandbox;
}

function cabecalhos(creds) {
  return { access_token: creds.apiKey, 'User-Agent': USER_AGENT };
}

/** Ambiente pela chave: $aact_prod_… é produção; $aact_hmlg_… é teste (sandbox). */
function ambienteDaChave(chave) {
  if (/^\$aact_prod_/.test(chave)) return 'producao';
  if (/^\$aact_hmlg_/.test(chave)) return 'sandbox';
  return null;
}

function traduzirErro(r, padrao) {
  if (r.rede) return 'Não foi possível falar com o Asaas agora. Tente de novo em instantes.';
  const msg = String(r.erro || '');
  if (r.status === 401) return 'O Asaas recusou a chave da API (não autorizado). Confira se copiou a chave certa e se o ambiente (teste ou produção) combina com ela.';
  if (r.status === 403) return 'O Asaas negou a operação com esta chave (confira as permissões da chave e se a conta está aprovada).';
  if (r.status === 429) return 'O Asaas pediu para esperar um pouco. Tente de novo em alguns minutos.';
  if (r.status === 400 || r.status === 422) return `O Asaas não aceitou os dados${msg ? `: ${msg}` : '.'}`;
  return padrao || 'O Asaas devolveu um erro. Tente de novo.';
}

/** Data (AAAA-MM-DD) no horário de Brasília — o Asaas trabalha com datas, não com minutos. */
function dataBrasilia(ms) {
  return new Date(ms - 3 * 3600 * 1000).toISOString().slice(0, 10);
}

/** Último instante (ms) do dia AAAA-MM-DD em Brasília: até aí a fatura vale. */
function fimDoDia(data) {
  return Date.parse(`${data}T23:59:59-03:00`);
}

/** Só aceita faturas em https e nos domínios do próprio Asaas (nada de enviar a cliente para outro lugar). */
function enderecoDaFatura(valor) {
  try {
    const u = new URL(String(valor));
    if (u.protocol !== 'https:' || u.username || u.password || u.port) return '';
    return HOSTS_DA_FATURA.has(u.hostname) ? u.href : '';
  } catch {
    return '';
  }
}

/** Status do Asaas -> os que o resto do sistema entende. */
function mapearStatus(s) {
  switch (String(s || '')) {
    case 'RECEIVED':
    case 'CONFIRMED':
      return 'approved';
    case 'OVERDUE':
      return 'expired';
    case 'DELETED':
      return 'cancelled';
    case 'REFUNDED':
    case 'REFUND_REQUESTED':
    case 'REFUND_IN_PROGRESS':
    case 'CHARGEBACK_REQUESTED':
    case 'CHARGEBACK_DISPUTE':
    case 'AWAITING_CHARGEBACK_REVERSAL':
      return 'refunded';
    default:
      return 'pending';
  }
}

function interpretarPagamento(p) {
  const valor = Number(p && p.value);
  return {
    provedor: 'asaas',
    id: p && typeof p.id === 'string' ? p.id : '',
    status: p && p.deleted === true ? 'cancelled' : mapearStatus(p && p.status),
    referencia: p && typeof p.externalReference === 'string' ? p.externalReference : '',
    valorCentavos: Number.isFinite(valor) ? Math.round(valor * 100) : NaN,
    fatura: enderecoDaFatura(p && p.invoiceUrl),
  };
}

async function acharOuCriarCliente(ctx, creds, p) {
  const cpf = digitos(p.cpf);
  const busca = await requisitar(ctx, 'asaas', 'GET', `${baseUrl(ctx, creds)}/customers?cpfCnpj=${encodeURIComponent(cpf)}&limit=1`, { headers: cabecalhos(creds), timeoutMs: 15000 });
  if (!busca.ok) return { ok: false, retentavel: busca.rede || busca.status >= 500, erro: traduzirErro(busca, 'O Asaas não respondeu ao procurar a cliente.') };
  const achado = busca.body && Array.isArray(busca.body.data) ? busca.body.data[0] : null;
  if (achado && ID_CLIENTE.test(String(achado.id))) return { ok: true, id: achado.id };

  const corpo = { name: texto(p.nome, 100), cpfCnpj: cpf, notificationDisabled: true };
  if (p.email) corpo.email = texto(p.email, 120);
  const celular = digitos(p.telefone);
  if (celular.length >= 10 && celular.length <= 11) corpo.mobilePhone = celular;
  const r = await requisitar(ctx, 'asaas', 'POST', `${baseUrl(ctx, creds)}/customers`, { headers: cabecalhos(creds), json: corpo, timeoutMs: 20000 });
  if (!r.ok || !r.body || !ID_CLIENTE.test(String(r.body.id))) {
    return { ok: false, retentavel: r.rede || r.status >= 500, erro: traduzirErro(r, 'O Asaas recusou o cadastro da cliente.') };
  }
  return { ok: true, id: r.body.id };
}

/**
 * Cria a cobrança com fatura e devolve o endereço dela.
 * @param {{valorCentavos:number,descricao:string,referencia:string,nome:string,cpf:string,email:string,telefone?:string,expiraEmMs:number}} p
 */
async function criarFatura(ctx, creds, p) {
  if (!creds || !creds.apiKey) return { ok: false, retentavel: false, erro: 'A chave da API do Asaas ainda não foi salva (Fretes → Ajustes → Conexões).' };
  const cliente = await acharOuCriarCliente(ctx, creds, p);
  if (!cliente.ok) return cliente;

  const vence = dataBrasilia(p.expiraEmMs);
  const corpo = {
    customer: cliente.id,
    billingType: 'UNDEFINED',
    value: deCentavos(p.valorCentavos),
    dueDate: vence,
    description: texto(p.descricao, 500),
    externalReference: p.referencia,
  };
  const r = await requisitar(ctx, 'asaas', 'POST', `${baseUrl(ctx, creds)}/payments`, { headers: cabecalhos(creds), json: corpo, timeoutMs: 25000 });
  if (!r.ok) return { ok: false, retentavel: r.rede || r.status >= 500, erro: traduzirErro(r, 'O Asaas recusou a criação da cobrança.') };
  const pag = interpretarPagamento(r.body || {});
  if (!ID_PAGAMENTO.test(pag.id)) {
    const b = r.body;
    ctx.log.error('Resposta inesperada do Asaas ao criar cobrança', {
      status: r.status,
      tipo: Array.isArray(b) ? 'lista' : typeof b,
      campos: b && typeof b === 'object' ? Object.keys(b).slice(0, 20).join(',') : '',
      formatoId: b && b.id !== undefined ? `${typeof b.id}:${String(b.id).replace(/[A-Za-z]/g, 'a').replace(/[0-9]/g, '9').slice(0, 40)}` : 'sem id',
    });
    return { ok: false, retentavel: false, erro: `O Asaas não devolveu o identificador da cobrança (HTTP ${r.status}). Confira em Cobranças, no Asaas, se alguma foi criada agora e exclua.` };
  }
  if (!pag.fatura) return { ok: false, retentavel: false, erro: 'O Asaas devolveu um endereço de pagamento inesperado; por segurança ele não foi usado.' };
  return { ok: true, pagamento: pag, venceEm: vence, expiraEmMs: fimDoDia(vence) };
}

async function consultarPagamento(ctx, creds, id) {
  if (!creds || !creds.apiKey) return { ok: false, retentavel: false, erro: 'A chave da API do Asaas ainda não foi salva.' };
  if (!ID_PAGAMENTO.test(String(id))) return { ok: false, retentavel: false, naoExiste: true, erro: 'Identificador de pagamento inválido.' };
  const r = await requisitar(ctx, 'asaas', 'GET', `${baseUrl(ctx, creds)}/payments/${id}`, { headers: cabecalhos(creds), timeoutMs: 15000 });
  if (r.status === 404) return { ok: false, retentavel: false, naoExiste: true, erro: 'Pagamento não encontrado no Asaas.' };
  if (!r.ok || !r.body) return { ok: false, retentavel: r.rede || r.status >= 500, erro: traduzirErro(r, 'Não foi possível consultar o pagamento no Asaas.') };
  return { ok: true, pagamento: interpretarPagamento(r.body) };
}

async function buscarPorReferencia(ctx, creds, referencia) {
  if (!creds || !creds.apiKey) return { ok: false, retentavel: false, erro: 'A chave da API do Asaas ainda não foi salva.' };
  const r = await requisitar(ctx, 'asaas', 'GET', `${baseUrl(ctx, creds)}/payments?externalReference=${encodeURIComponent(referencia)}&limit=20`, { headers: cabecalhos(creds), timeoutMs: 15000 });
  if (!r.ok || !r.body || !Array.isArray(r.body.data)) return { ok: false, retentavel: r.rede || r.status >= 500, erro: traduzirErro(r, 'Não foi possível consultar os pagamentos no Asaas.') };
  return { ok: true, pagamentos: r.body.data.map(interpretarPagamento).filter((x) => ID_PAGAMENTO.test(x.id)) };
}

/** Exclui uma cobrança ainda pendente (para a cliente não pagar um link antigo). */
async function excluirPagamento(ctx, creds, id) {
  if (!creds || !creds.apiKey || !ID_PAGAMENTO.test(String(id))) return { ok: false };
  const r = await requisitar(ctx, 'asaas', 'DELETE', `${baseUrl(ctx, creds)}/payments/${id}`, { headers: cabecalhos(creds), timeoutMs: 15000 });
  return { ok: r.ok };
}

/** Botão "Testar conexões": só lê (lista 1 cliente). */
async function testar(ctx, creds) {
  if (!creds || !creds.apiKey) return { ok: false, mensagem: 'Chave da API do Asaas não salva.' };
  const r = await requisitar(ctx, 'asaas', 'GET', `${baseUrl(ctx, creds)}/customers?limit=1`, { headers: cabecalhos(creds), timeoutMs: 15000 });
  if (!r.ok) return { ok: false, mensagem: traduzirErro(r, 'O Asaas não respondeu como esperado.') };
  const ambiente = creds.ambiente === 'producao' ? 'produção' : 'teste (sandbox)';
  return { ok: true, mensagem: `Conectado ao Asaas (${ambiente}).` };
}

/** O Asaas repete o token que você cadastrou no cabeçalho `asaas-access-token`. Comparação em tempo constante. */
async function tokenDoAvisoConfere(recebido, esperado) {
  if (!esperado || typeof recebido !== 'string' || !recebido) return false;
  const [a, b] = await Promise.all([sha256Hex(recebido), sha256Hex(esperado)]);
  return textosIguais(a, b);
}

export { baseUrl, ambienteDaChave, enderecoDaFatura, interpretarPagamento, mapearStatus, criarFatura, consultarPagamento, buscarPorReferencia, excluirPagamento, testar, tokenDoAvisoConfere, dataBrasilia, fimDoDia, ID_PAGAMENTO };
