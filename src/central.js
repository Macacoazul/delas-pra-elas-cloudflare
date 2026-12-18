/**
 * "Minha central": o que a cliente logada vê e pode fazer.
 *
 *   painel           peças compradas nas lives (a pagar, pagas, brindes), fretes (cotação, pagamento, rastreio) e perfil
 *   salvarPerfil     WhatsApp, CPF e endereço de entrega (o e-mail é o login: só a loja troca)
 *   pedirFrete       cria o link de frete com as peças em aberto (caixa e peso dos ajustes da loja) e devolve o endereço
 *                    da página de frete, onde ela cota no Melhor Envio e paga no Asaas/Mercado Pago, como sempre
 *   preencher        dados para já vir preenchida a página de frete (só de um frete DELA)
 *   cep              rua, bairro e cidade de um CEP (para o formulário de endereço; só para quem está logada)
 *
 * Regra de ouro: o id da cliente vem SEMPRE da sessão (login-cliente.js), nunca do pedido. Nada aqui recebe um clienteId
 * de fora, então uma cliente nunca vê nem mexe no que é de outra.
 */
import * as Fretes from './fretes.js';
import * as Perfis from './perfis.js';
import * as ViaCep from './viacep.js';
import { ErroNegocio, lerConfig, numeroEntre } from './dados.js';
import * as U from './util.js';

const centavos = (v) => Math.round(Number(v) * 100) || 0;
const JA_PAGOS = ['pago', 'etiqueta', 'postado', 'entregue'];

async function fichaDa(ctx, clienteId) {
  const s = await ctx.db.doc(`clientes/${clienteId}`).get();
  if (!s.exists) throw new ErroNegocio('sem_cadastro', 'Não achamos o seu cadastro. Fale com a loja pelo WhatsApp.', 404);
  return s.data();
}

/** CPF só com o meio à mostra (quem pegar o celular dela aberto não leva o CPF inteiro). */
function cpfMascarado(cpf) {
  const d = U.digitos(cpf);
  return d.length === 11 ? `***.${d.slice(3, 6)}.${d.slice(6, 9)}-**` : '';
}

async function vendasDa(ctx, clienteId) {
  return (await ctx.db.collection('vendas').where('clienteId', '==', clienteId).get()).docs;
}

/** O frete como a cliente vê: sem token interno de pagamento, sem CPF, sem nada da loja. */
function freteParaCliente(f) {
  const pag = f.pagamento || null;
  const r = f.rastreio || null;
  return {
    id: f.id,
    status: f.status,
    criadoEm: f.criadoEm || 0,
    atualizadoEm: f.atualizadoEm || 0,
    pedidoPelaCliente: f.pedidoPelaCliente === true,
    pecas: (Array.isArray(f.pecas) ? f.pecas : []).map((p) => ({ nome: p.nome, valorCentavos: p.centavos })),
    descontoCentavos: f.descontoCentavos || 0,
    pecasCentavos: f.pecasCentavos || 0,
    cidade: f.cidade || '',
    uf: f.uf || '',
    servico: f.servico ? { empresa: f.servico.empresa, nome: f.servico.nome, precoCentavos: f.servico.precoCentavos, prazoDias: f.servico.prazoDias } : null,
    pagamento: pag ? { status: pag.status, valorCentavos: pag.valorCentavos || 0, pagoEm: pag.pagoEm || 0, expiraEm: pag.expiraEm || 0 } : null,
    rastreio: r && (r.codigo || r.status) ? { codigo: r.codigo || '', url: r.url || '', status: r.status || '', postadoEm: r.postadoEm || 0, entregueEm: r.entregueEm || 0 } : null,
    // o link da página de frete é dela: a central só mostra enquanto ele serve para alguma coisa
    link: f.status !== 'cancelado' && f.token ? `/f/${f.token}` : '',
  };
}

async function painel(ctx, clienteId) {
  const ficha = await fichaDa(ctx, clienteId);
  const [perfil, vendas, fretes, cfg] = await Promise.all([Perfis.lerPerfil(ctx, clienteId), vendasDa(ctx, clienteId), Fretes.fretesDaCliente(ctx, clienteId), lerConfig(ctx)]);
  const abertos = fretes.filter((f) => Fretes.ANTES_DO_PAGAMENTO.includes(f.status));
  const noLink = new Map();
  for (const f of abertos) for (const p of Array.isArray(f.pecas) ? f.pecas : []) noLink.set(p.id, f.id);

  const pecas = vendas
    .map((d) => ({ id: d.id, v: d.data() || {} }))
    .filter(({ v }) => v.data)
    .map(({ id, v }) => ({
      id,
      nome: U.texto(v.peca, 160) || 'Peça',
      codigo: U.texto(v.codigo, 40),
      data: v.data,
      valorCentavos: centavos(v.valor),
      pago: v.pago === true,
      brinde: v.brinde === true,
      brindeUsado: v.brinde === true && !!v.usadoNoFrete,
      noFrete: noLink.get(id) || '',
    }))
    .sort((a, b) => b.data.localeCompare(a.data) || a.nome.localeCompare(b.nome));

  const nome = U.texto(ficha.nome, 80);
  return {
    cliente: {
      nome,
      primeiroNome: nome.split(' ')[0] || '',
      whatsapp: U.digitos(ficha.whatsapp).slice(0, 15),
      instagram: U.texto(ficha.instagram, 40),
      email: perfil.email,
      cpf: cpfMascarado(perfil.cpf),
      temCpf: !!perfil.cpf,
      endereco: perfil.endereco,
    },
    pecas,
    fretes: fretes.sort((a, b) => (b.criadoEm || 0) - (a.criadoEm || 0)).slice(0, 60).map(freteParaCliente),
    loja: {
      whatsapp: cfg.remetente.telefone || '',
      podePedirFrete: cfg.central.ativa && !!cfg.origemCep,
    },
  };
}

/** Ela atualiza WhatsApp, CPF e endereço. O e-mail continua o mesmo (é o login dela). */
async function salvarPerfil(ctx, clienteId, entrada) {
  const e = entrada && typeof entrada === 'object' ? entrada : {};
  await fichaDa(ctx, clienteId);
  const atual = await Perfis.lerPerfil(ctx, clienteId);
  // CPF em branco = manter o que já está (a tela mostra só o final dele)
  const cpf = U.digitos(e.cpf) ? U.digitos(e.cpf) : atual.cpf;
  const novo = await Perfis.salvarPerfil(ctx, clienteId, { email: atual.email, cpf, endereco: e.endereco || {} });
  const whats = U.digitos(e.whatsapp);
  if (e.whatsapp !== undefined) {
    if (whats && (whats.length < 10 || whats.length > 13)) throw new ErroNegocio('telefone_invalido', 'WhatsApp com DDD, só números. Exemplo: 47 99999-9999.');
    if (whats) await ctx.db.doc(`clientes/${clienteId}`).set({ whatsapp: whats }, { merge: true });
  }
  return { ok: true, cpf: cpfMascarado(novo.cpf), endereco: novo.endereco };
}

const mesmoConjunto = (a, b) => a.length === b.length && a.every((x) => b.includes(x));

/**
 * Cria (ou reaproveita) o link de frete com as peças em aberto que ela escolheu. Se nenhuma for escolhida, vão todas.
 * Um link em aberto SEM pagamento começado com alguma dessas peças é cancelado e refeito; com pagamento em andamento,
 * ela é mandada de volta para ele (dois pagamentos das mesmas peças nunca ficam abertos ao mesmo tempo).
 */
async function pedirFrete(ctx, clienteId, entrada) {
  const cfg = await lerConfig(ctx);
  if (!cfg.central.ativa) throw new ErroNegocio('central_fechada', 'Por enquanto a loja manda o link do frete pelo WhatsApp.', 403);
  if (!cfg.origemCep) throw new ErroNegocio('sem_origem', 'A loja ainda está configurando os envios. Fale com ela pelo WhatsApp.', 503);
  const ficha = await fichaDa(ctx, clienteId);
  const vendas = await vendasDa(ctx, clienteId);
  const emAberto = vendas.filter((d) => {
    const v = d.data() || {};
    return v.pago !== true && v.brinde !== true && Number(v.valor) > 0;
  });
  const pedidas = Array.isArray(entrada && entrada.vendaIds) && entrada.vendaIds.length ? [...new Set(entrada.vendaIds)] : emAberto.map((d) => d.id);
  if (!pedidas.length) throw new ErroNegocio('sem_pecas', 'Você não tem peças esperando pagamento. Se precisa combinar um envio, fale com a loja.', 409);
  if (!pedidas.every((id) => emAberto.some((d) => d.id === id))) throw new ErroNegocio('peca_invalida', 'Uma das peças já foi paga ou saiu da sua lista. Atualize a página e tente de novo.', 409);

  const abertos = (await Fretes.fretesDaCliente(ctx, clienteId)).filter((f) => Fretes.ANTES_DO_PAGAMENTO.includes(f.status));
  for (const f of abertos) {
    const ids = (Array.isArray(f.pecas) ? f.pecas : []).map((p) => p.id);
    if (mesmoConjunto(ids, pedidas)) return { link: `/f/${f.token}`, reaproveitado: true };
  }
  const agora = ctx.now();
  for (const f of abertos) {
    const ids = (Array.isArray(f.pecas) ? f.pecas : []).map((p) => p.id);
    if (!ids.some((id) => pedidas.includes(id))) continue;
    const pagando = f.pagamento && f.pagamento.status === 'pending' && f.pagamento.expiraEm > agora;
    if (pagando) {
      throw new ErroNegocio('pagamento_aberto', 'Você já tem um pagamento aberto com essas peças. Termine por ele, ou peça para a loja cancelar e refazer.', 409, { link: `/f/${f.token}` });
    }
    await Fretes.cancelarFrete(ctx, f.id);
  }

  const caixa = cfg.caixas.find((c) => c.id === cfg.central.caixaId) || cfg.caixas[0];
  const pesoKg = Math.round(Math.min(30, cfg.central.pesoBaseKg + cfg.central.pesoPorPecaKg * pedidas.length) * 1000) / 1000;
  const soma = emAberto.filter((d) => pedidas.includes(d.id)).reduce((t, d) => t + Number(d.data().valor || 0), 0);
  const r = await Fretes.criarFrete(
    ctx,
    { email: 'pedido pela cliente' },
    {
      clienteId,
      clienteNome: U.texto(ficha.nome, 80),
      whatsapp: ficha.whatsapp,
      caixaId: caixa.id,
      pesoKg: numeroEntre(pesoKg, 0.01, 30, 0.3),
      valorDeclarado: Math.min(10000, Math.max(1, Math.round(soma * 100) / 100)),
      vendaIds: pedidas,
      pedidoPelaCliente: true,
    },
  );
  return { link: `/f/${r.token}`, reaproveitado: false };
}

/** Dados para preencher a página de frete. Só para um frete DELA; de outra pessoa, nada (como se não estivesse logada). */
async function preencher(ctx, clienteId, token) {
  if (typeof token !== 'string' || !/^[A-Za-z0-9_-]{32}$/.test(token)) return { dados: null };
  const q = await ctx.db.collection('fretes').where('token', '==', token).limit(1).get();
  if (q.empty || q.docs[0].data().clienteId !== clienteId) return { dados: null };
  const ficha = await fichaDa(ctx, clienteId);
  const p = await Perfis.lerPerfil(ctx, clienteId);
  return {
    dados: {
      nome: U.texto(ficha.nome, 80),
      telefone: U.digitos(ficha.whatsapp).slice(-11),
      email: p.email,
      cpf: p.cpf,
      cep: p.endereco.cep,
      rua: p.endereco.rua,
      numero: p.endereco.numero,
      complemento: p.endereco.complemento,
      bairro: p.endereco.bairro,
      cidade: p.endereco.cidade,
      uf: p.endereco.uf,
    },
  };
}

/** Endereço de um CEP (o navegador da cliente não fala com o ViaCEP direto: a página só conversa com o próprio site). */
async function cep(ctx, bruto) {
  const c = U.limparCep(bruto);
  if (!c) throw new ErroNegocio('cep_invalido', 'CEP inválido. Confira os 8 números.');
  const r = await ViaCep.consultar(ctx, c);
  if (!r.ok) {
    if (r.naoEncontrado) throw new ErroNegocio('cep_nao_encontrado', 'Não achamos esse CEP. Confira os números.', 404);
    return { cep: c, endereco: null };
  }
  return { cep: c, endereco: { rua: r.endereco.rua, bairro: r.endereco.bairro, cidade: r.endereco.cidade, uf: r.endereco.uf } };
}

export { painel, salvarPerfil, pedirFrete, preencher, cep, cpfMascarado, JA_PAGOS };
