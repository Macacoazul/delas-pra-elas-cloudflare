/**
 * Tokens do Melhor Envio, Mercado Pago, Asaas, Google (login das clientes) e Resend (e-mail do código de acesso).
 *
 * Ficam em `privado/credenciais`, uma coleção que nenhuma rota entrega ao navegador e que é gravada cifrada no banco:
 * só o servidor (estas funções) lê e escreve. A tela nunca recebe o valor de volta — só "configurado",
 * os últimos caracteres e o que falta.
 */
import * as ME from './melhor-envio.js';
import * as MP from './mercado-pago.js';
import * as AS from './asaas.js';
import * as U from './util.js';
import { deBase64 } from './cripto.js';
import { ErroNegocio, lerConfig, lerCredenciais } from './dados.js';

/** Permissões que o token do Melhor Envio precisa ter para o fluxo completo. */
const ESCOPOS_NECESSARIOS = [
  'shipping-calculate',
  'cart-read',
  'cart-write',
  'shipping-checkout',
  'shipping-generate',
  'shipping-print',
  'shipping-tracking',
  'orders-read',
];

function finalDe(s) {
  return s ? `…${String(s).slice(-4)}` : '';
}

/** Lê exp/scopes do JWT do Melhor Envio sem validar assinatura (só para avisar a administradora). */
function lerJwt(token) {
  try {
    const partes = String(token).split('.');
    if (partes.length !== 3) return null;
    const p = JSON.parse(new TextDecoder().decode(deBase64(partes[1])));
    let escopos = null;
    if (Array.isArray(p.scopes)) escopos = p.scopes.map(String);
    else if (typeof p.scope === 'string') escopos = p.scope.split(/\s+/).filter(Boolean);
    return { expiraEm: Number.isFinite(p.exp) ? p.exp * 1000 : null, escopos };
  } catch {
    return null;
  }
}

async function status(ctx) {
  const c = await lerCredenciais(ctx);
  const cfg = await lerConfig(ctx);
  const jwt = c.me.token ? lerJwt(c.me.token) : null;
  const faltando = jwt && jwt.escopos ? ESCOPOS_NECESSARIOS.filter((e) => !jwt.escopos.includes(e)) : null;
  return {
    melhorEnvio: {
      configurado: !!c.me.token,
      final: finalDe(c.me.token),
      ambiente: c.me.ambiente,
      emailContato: c.me.emailContato,
      expiraEm: jwt ? jwt.expiraEm : null,
      escopos: jwt ? jwt.escopos : null,
      escoposFaltando: faltando,
    },
    mercadoPago: {
      configurado: !!c.mp.accessToken,
      final: finalDe(c.mp.accessToken),
      producao: c.mp.accessToken ? c.mp.accessToken.startsWith('APP_USR-') : null,
      webhookConfigurado: !!c.mp.webhookSecret,
    },
    asaas: {
      configurado: !!c.asaas.apiKey,
      final: finalDe(c.asaas.apiKey),
      ambiente: c.asaas.ambiente,
      webhookConfigurado: !!c.asaas.webhookToken,
      provedorAtivo: cfg.provedorPagamento,
    },
    // Área das clientes: o login com Google precisa do ID e do segredo do cliente OAuth; o código por e-mail, da chave do Resend.
    google: { configurado: !!(c.google.clientId && c.google.clientSecret), clientId: c.google.clientId, segredoFinal: finalDe(c.google.clientSecret) },
    resend: { configurado: !!c.resend.apiKey, final: finalDe(c.resend.apiKey), remetente: cfg.central.emailDe },
    remetenteDocumentoConfigurado: !!c.remetenteDocumento,
    origemCepConfigurado: !!cfg.origemCep,
    escoposNecessarios: ESCOPOS_NECESSARIOS,
  };
}

/** Aceita o token colado com "Bearer ", quebras de linha ou aspas e devolve só o token. */
function limparToken(bruto, max) {
  let t = String(bruto === undefined || bruto === null ? '' : bruto).trim();
  t = t.replace(/^bearer\s+/i, '').replace(/^["']|["']$/g, '');
  if (/\s/.test(t)) throw new ErroNegocio('token_invalido', 'O token tem espaços ou quebras de linha no meio. Copie de novo, inteiro e de uma vez só.');
  if (t.length > max) throw new ErroNegocio('token_invalido', 'O token é longo demais para ser válido. Confira o que foi colado.');
  return t;
}

/**
 * Campos em branco mantêm o valor atual; para remover um segredo use `remover: ['melhorEnvioToken', ...]`.
 */
async function salvar(ctx, entrada) {
  const ref = ctx.db.doc('privado/credenciais');
  const atual = (await ref.get()).data() || {};
  const me = { ...(atual.melhorEnvio || {}) };
  const mp = { ...(atual.mercadoPago || {}) };
  const asaas = { ...(atual.asaas || {}) };
  const google = { ...(atual.google || {}) };
  const resend = { ...(atual.resend || {}) };
  let doc = atual.remetenteDocumento || '';
  const e = entrada || {};
  const agora = ctx.now();

  if (e.melhorEnvio) {
    const x = e.melhorEnvio;
    if (x.token !== undefined && String(x.token).trim() !== '') {
      const t = limparToken(x.token, 4096);
      if (t.length < 20) throw new ErroNegocio('token_invalido', 'Esse token do Melhor Envio parece curto demais. Copie de novo, inteiro.');
      me.token = t;
      me.salvoEm = agora;
    }
    if (x.ambiente !== undefined) {
      if (!['sandbox', 'producao'].includes(x.ambiente)) throw new ErroNegocio('ambiente_invalido', 'Escolha sandbox (teste) ou produção.');
      me.ambiente = x.ambiente;
    }
    if (x.emailContato !== undefined && String(x.emailContato).trim() !== '') {
      if (!U.emailValido(x.emailContato)) throw new ErroNegocio('email_invalido', 'E-mail de contato inválido.');
      me.emailContato = String(x.emailContato).trim();
    }
  }
  if (e.mercadoPago) {
    const x = e.mercadoPago;
    if (x.accessToken !== undefined && String(x.accessToken).trim() !== '') {
      const t = limparToken(x.accessToken, 400);
      if (!/^(APP_USR|TEST)-[A-Za-z0-9-]{20,}$/.test(t)) {
        throw new ErroNegocio('token_invalido', 'O Access Token do Mercado Pago deve começar com APP_USR- (produção) ou TEST- (teste).');
      }
      mp.accessToken = t;
      mp.salvoEm = agora;
    }
    if (x.webhookSecret !== undefined && String(x.webhookSecret).trim() !== '') {
      const t = limparToken(x.webhookSecret, 200);
      if (t.length < 16) throw new ErroNegocio('segredo_invalido', 'A assinatura secreta do webhook parece curta demais. Copie de novo.');
      mp.webhookSecret = t;
    }
  }
  if (e.asaas) {
    const x = e.asaas;
    if (x.apiKey !== undefined && String(x.apiKey).trim() !== '') {
      const t = limparToken(x.apiKey, 400);
      const amb = AS.ambienteDaChave(t);
      if (!amb || !/^\$aact_(prod|hmlg)_[A-Za-z0-9_=:+/.-]{20,}$/.test(t)) {
        throw new ErroNegocio('token_invalido', 'A chave da API do Asaas começa com $aact_prod_ (produção) ou $aact_hmlg_ (teste). Copie de novo, inteira.');
      }
      asaas.apiKey = t;
      asaas.ambiente = amb; // o ambiente vem da própria chave: não dá para misturar teste com produção
      asaas.salvoEm = agora;
    }
    if (x.webhookToken !== undefined && String(x.webhookToken).trim() !== '') {
      const t = limparToken(x.webhookToken, 255);
      if (t.length < 32) throw new ErroNegocio('segredo_invalido', 'O token do aviso do Asaas precisa ter de 32 a 255 caracteres, sem espaços.');
      asaas.webhookToken = t;
    }
  }
  if (e.google) {
    const x = e.google;
    if (x.clientId !== undefined && String(x.clientId).trim() !== '') {
      const t = limparToken(x.clientId, 200);
      if (!/^[0-9]{6,30}-[a-z0-9]{10,64}\.apps\.googleusercontent\.com$/.test(t)) {
        throw new ErroNegocio('token_invalido', 'O ID do cliente do Google termina com .apps.googleusercontent.com. Copie de novo, inteiro.');
      }
      google.clientId = t;
    }
    if (x.clientSecret !== undefined && String(x.clientSecret).trim() !== '') {
      const t = limparToken(x.clientSecret, 200);
      if (!/^[A-Za-z0-9_-]{20,100}$/.test(t)) throw new ErroNegocio('token_invalido', 'A chave secreta do cliente do Google parece errada (costuma começar com GOCSPX-). Copie de novo.');
      google.clientSecret = t;
      google.salvoEm = agora;
    }
  }
  if (e.resend) {
    const x = e.resend;
    if (x.apiKey !== undefined && String(x.apiKey).trim() !== '') {
      const t = limparToken(x.apiKey, 200);
      if (!/^re_[A-Za-z0-9_]{16,}$/.test(t)) throw new ErroNegocio('token_invalido', 'A chave do Resend começa com re_. Copie de novo, inteira.');
      resend.apiKey = t;
      resend.salvoEm = agora;
    }
  }
  if (e.remetenteDocumento !== undefined && String(e.remetenteDocumento).trim() !== '') {
    const d = U.digitos(e.remetenteDocumento);
    if (!(U.cpfValido(d) || U.cnpjValido(d))) throw new ErroNegocio('documento_invalido', 'CPF ou CNPJ de quem envia está inválido.');
    doc = d;
  }

  for (const chave of Array.isArray(e.remover) ? e.remover : []) {
    if (chave === 'melhorEnvioToken') delete me.token;
    else if (chave === 'mercadoPagoToken') delete mp.accessToken;
    else if (chave === 'mercadoPagoWebhook') delete mp.webhookSecret;
    else if (chave === 'asaasChave') delete asaas.apiKey;
    else if (chave === 'asaasWebhook') delete asaas.webhookToken;
    else if (chave === 'google') {
      delete google.clientId;
      delete google.clientSecret;
    } else if (chave === 'resendChave') delete resend.apiKey;
  }

  await ref.set({ melhorEnvio: me, mercadoPago: mp, asaas, google, resend, remetenteDocumento: doc, atualizadoEm: agora });
  return status(ctx);
}

async function testar(ctx) {
  const c = await lerCredenciais(ctx);
  const cfg = await lerConfig(ctx);
  const [me, mp, asaas] = await Promise.all([
    ME.testar(ctx, c.me, cfg.origemCep),
    c.mp.accessToken || !c.asaas.apiKey ? MP.testar(ctx, c.mp) : Promise.resolve({ ok: false, mensagem: 'Não usado (o Asaas é o provedor).' }),
    c.asaas.apiKey || !c.mp.accessToken ? AS.testar(ctx, c.asaas) : Promise.resolve({ ok: false, mensagem: 'Não usado.' }),
  ]);
  return { melhorEnvio: me, mercadoPago: mp, asaas };
}

export { status, salvar, testar, lerJwt, limparToken };
