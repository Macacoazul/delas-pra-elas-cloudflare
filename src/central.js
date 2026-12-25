/**
 * "Minha central": o que a cliente logada vê e pode fazer.
 *
 *   painel           peças compradas nas lives (a pagar, pagas, brindes), fretes (cotação, pagamento, rastreio) e perfil
 *   salvarPerfil     WhatsApp, CPF e endereço de entrega (o e-mail é o login: só a loja troca)
 *   pagarPecas       abre o pagamento SÓ das peças em aberto (Asaas/Mercado Pago), com os dados do cadastro dela
 *   pedirEnvio       com as peças já pagas, dentro do prazo da loja: cria o link do frete (só o frete é cobrado) e devolve
 *                    o endereço da página de frete, onde ela cota no Melhor Envio e paga
 *   pedirFrete       (antigo) peças em aberto + frete num pagamento só
 *   preencher        dados para já vir preenchida a página de frete (só de um frete DELA)
 *   cep              rua, bairro e cidade de um CEP (para o formulário de endereço; só para quem está logada)
 *
 * Regra de ouro: o id da cliente vem SEMPRE da sessão (login-cliente.js), nunca do pedido. Nada aqui recebe um clienteId
 * de fora, então uma cliente nunca vê nem mexe no que é de outra.
 */
import * as Fretes from './fretes.js';
import * as Perfis from './perfis.js';
import * as Listas from './listas.js';
import * as ViaCep from './viacep.js';
import { ErroNegocio, lerConfig, numeroEntre } from './dados.js';
import * as U from './util.js';

const centavos = (v) => Math.round(Number(v) * 100) || 0;
const JA_PAGOS = ['pago', 'etiqueta', 'postado', 'entregue'];
const DIA_MS = 86400000;

/** Último dia (AAAA-MM-DD) para pedir o envio de uma peça da live de `data`; '' = sem prazo. */
function prazoDoEnvio(data, dias) {
  if (!dias || !/^\d{4}-\d{2}-\d{2}$/.test(data || '')) return '';
  return new Date(Date.parse(`${data}T12:00:00Z`) + dias * DIA_MS).toISOString().slice(0, 10);
}
const hojeEmBrasilia = (agora) => new Date(agora - 3 * 3600000).toISOString().slice(0, 10);

/**
 * Onde cada peça está: num pagamento de peças aberto, num envio aberto, ou já enviada (frete pago com ela no pacote).
 * Vale também para os links antigos (peças + frete juntos): pagas por eles já foram junto no pacote.
 */
function mapaDosFretes(fretes) {
  const pagando = new Map();
  const noEnvio = new Map();
  const enviadas = new Set();
  for (const f of fretes) {
    const aberto = Fretes.ANTES_DO_PAGAMENTO.includes(f.status);
    const pecas = Array.isArray(f.pecas) ? f.pecas : [];
    const itens = Array.isArray(f.itens) ? f.itens : [];
    if (f.tipo === 'pecas') {
      if (aberto) for (const p of pecas) pagando.set(p.id, f.id);
      continue;
    }
    for (const p of [...pecas, ...itens]) {
      if (aberto) noEnvio.set(p.id, f.id);
      else if (JA_PAGOS.includes(f.status)) enviadas.add(p.id);
    }
  }
  return { pagando, noEnvio, enviadas };
}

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
function freteParaCliente(f, listas = new Map(), agora = 0) {
  const pag = f.pagamento || null;
  const r = f.rastreio || null;
  return {
    id: f.id,
    status: f.status,
    criadoEm: f.criadoEm || 0,
    atualizadoEm: f.atualizadoEm || 0,
    pedidoPelaCliente: f.pedidoPelaCliente === true,
    tipo: f.tipo === 'pecas' || f.tipo === 'envio' ? f.tipo : '',
    pecaIds: f.tipo === 'pecas' && Array.isArray(f.pecas) ? f.pecas.map((p) => p.id) : [],
    itens: (Array.isArray(f.itens) ? f.itens : []).map((p) => ({ nome: p.nome, valorCentavos: p.centavos })),
    pecas: (Array.isArray(f.pecas) ? f.pecas : []).map((p) => ({ nome: p.nome, valorCentavos: p.centavos })),
    descontoCentavos: f.descontoCentavos || 0,
    pecasCentavos: f.pecasCentavos || 0,
    cidade: f.cidade || '',
    uf: f.uf || '',
    servico: f.servico ? { empresa: f.servico.empresa, nome: f.servico.nome, precoCentavos: f.servico.precoCentavos, prazoDias: f.servico.prazoDias } : null,
    pagamento: pag ? { status: pag.status, valorCentavos: pag.valorCentavos || 0, pagoEm: pag.pagoEm || 0, expiraEm: pag.expiraEm || 0 } : null,
    despachadoEm: f.status === 'etiqueta' ? f.despachadoEm || 0 : 0,
    rastreio: r && (r.codigo || r.status) ? { codigo: r.codigo || '', url: r.url || '', status: r.status || '', postadoEm: r.postadoEm || 0, entregueEm: r.entregueEm || 0 } : null,
    // o link da página de frete é dela: a central só mostra enquanto ele serve para alguma coisa
    link: f.status !== 'cancelado' && f.tipo !== 'pecas' && f.token ? `/f/${f.token}` : '',
    lista: Listas.paraCliente(listas.get(f.listaId) || null, agora),
  };
}

/**
 * Uma cobrança aberta (peças ou envio) que não bate mais com as peças: a peça foi apagada, mudou de preço,
 * já foi paga por outro pagamento ou (no envio) deixou de estar paga. Devolve o motivo, ou '' se ainda vale.
 */
function motivoDesatualizada(f, vendasPorId) {
  if (!Fretes.ANTES_DO_PAGAMENTO.includes(f.status)) return '';
  if (f.tipo === 'pecas') {
    for (const p of Array.isArray(f.pecas) ? f.pecas : []) {
      const v = vendasPorId.get(p.id);
      if (!v) return 'peca_apagada';
      if (v.pago === true) return 'peca_ja_paga';
      if (centavos(v.valor) !== p.centavos) return 'preco_mudou';
    }
  } else if (f.tipo === 'envio') {
    for (const p of Array.isArray(f.itens) ? f.itens : []) {
      const v = vendasPorId.get(p.id);
      if (!v) return 'peca_apagada';
      if (v.pago !== true) return 'peca_nao_paga';
    }
  }
  return '';
}

/**
 * Cancela as cobranças abertas desatualizadas (e exclui a fatura antiga no Asaas). Antes confere o pagamento:
 * se ela pagou nesse meio-tempo, não cancela. Devolve a lista de fretes já com os status novos.
 */
async function revisarCobrancas(ctx, fretes, vendasPorId) {
  const saida = [];
  for (const f of fretes) {
    const motivo = motivoDesatualizada(f, vendasPorId);
    if (!motivo) {
      saida.push(f);
      continue;
    }
    try {
      if (f.status === 'aguardando_pagamento') await Fretes.sincronizarPagamento(ctx, f.id).catch(() => null);
      const s = await ctx.db.doc(`fretes/${f.id}`).get();
      const atual = s.exists ? { id: f.id, ...s.data() } : f;
      if (!Fretes.ANTES_DO_PAGAMENTO.includes(atual.status)) {
        saida.push(atual);
        continue;
      }
      await Fretes.cancelarFrete(ctx, f.id);
      await ctx.db.doc(`fretes/${f.id}`).update({ canceladoMotivo: motivo });
      saida.push({ ...atual, status: 'cancelado', canceladoMotivo: motivo });
      ctx.log.info('Cobrança desatualizada cancelada', { freteId: f.id, motivo });
    } catch (e) {
      ctx.log.warn('Não foi possível cancelar a cobrança desatualizada', { freteId: f.id, motivo: U.limparParaLog(e && e.message) });
      saida.push(f);
    }
  }
  return saida;
}

/** Rotina: revisa as cobranças abertas de peças e de envio de todas as clientes (no máximo `limite` por rodada). */
async function revisarCobrancasAbertas(ctx, limite = 20) {
  let revisadas = 0;
  for (const status of Fretes.ANTES_DO_PAGAMENTO) {
    const q = await ctx.db.collection('fretes').where('status', '==', status).get();
    for (const d of q.docs) {
      const f = { id: d.id, ...d.data() };
      if (f.tipo !== 'pecas' && f.tipo !== 'envio') continue;
      if (revisadas >= limite) return revisadas;
      revisadas += 1;
      const ids = [...(f.pecas || []), ...(f.itens || [])].map((p) => p.id);
      const vendas = new Map();
      for (const id of ids) {
        const v = await ctx.db.doc(`vendas/${id}`).get();
        if (v.exists) vendas.set(id, v.data());
      }
      await revisarCobrancas(ctx, [f], vendas);
    }
  }
  return revisadas;
}

async function painel(ctx, clienteId) {
  const ficha = await fichaDa(ctx, clienteId);
  const [perfil, vendas, fretesBrutos, cfg] = await Promise.all([Perfis.lerPerfil(ctx, clienteId), vendasDa(ctx, clienteId), Fretes.fretesDaCliente(ctx, clienteId), lerConfig(ctx)]);
  const fretes = await revisarCobrancas(ctx, fretesBrutos, new Map(vendas.map((d) => [d.id, d.data() || {}])));
  const mapa = mapaDosFretes(fretes);
  const dias = cfg.central.prazoEnvioDias;
  const agora = ctx.now();
  const hoje = hojeEmBrasilia(agora);
  const listaAtual = await Listas.atual(ctx);
  const recentes = fretes.sort((a, b) => (b.criadoEm || 0) - (a.criadoEm || 0)).slice(0, 60);
  const listas = new Map();
  for (const id of new Set(recentes.map((f) => f.listaId).filter(Boolean))) listas.set(id, await Listas.ler(ctx, id));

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
      noFrete: mapa.noEnvio.get(id) || mapa.pagando.get(id) || '',
      pagando: mapa.pagando.get(id) || '',
      noEnvio: mapa.noEnvio.get(id) || '',
      enviada: mapa.enviadas.has(id),
      prazoEnvio: prazoDoEnvio(v.data, dias),
      prazoVencido: !!dias && prazoDoEnvio(v.data, dias) < hoje,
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
    fretes: recentes.map((f) => freteParaCliente(f, listas, agora)),
    loja: {
      whatsapp: cfg.remetente.telefone || '',
      podePedirFrete: cfg.central.ativa && !!cfg.origemCep,
      podePagarPecas: cfg.central.ativa,
      prazoEnvioDias: dias,
      lista: listaAtual ? Listas.paraCliente(listaAtual, agora) : null,
    },
  };
}

/**
 * Painel da dona: clientes com peças pagas que ainda NÃO pediram o envio (estão só juntando na sacolinha).
 * Peças num pedido de envio aberto ou já enviadas ficam de fora; brindes também.
 */
async function sacolinhasAtivas(ctx) {
  const cfg = await lerConfig(ctx);
  const dias = cfg.central.prazoEnvioDias;
  const hoje = hojeEmBrasilia(ctx.now());
  const [qf, qv, qc] = await Promise.all([ctx.db.collection('fretes').get(), ctx.db.collection('vendas').where('pago', '==', true).get(), ctx.db.collection('clientes').get()]);
  const mapa = mapaDosFretes(qf.docs.map((d) => ({ id: d.id, ...d.data() })));
  const fichas = new Map(qc.docs.map((d) => [d.id, d.data() || {}]));
  const porCliente = new Map();
  for (const d of qv.docs) {
    const v = d.data() || {};
    if (v.brinde === true || !v.clienteId || !v.data || mapa.enviadas.has(d.id) || mapa.noEnvio.has(d.id) || mapa.pagando.has(d.id)) continue;
    if (!porCliente.has(v.clienteId)) porCliente.set(v.clienteId, []);
    porCliente.get(v.clienteId).push({
      id: d.id,
      nome: U.texto(v.peca, 160) || 'Peça',
      codigo: U.texto(v.codigo, 40),
      data: v.data,
      valorCentavos: centavos(v.valor),
      prazoVencido: !!dias && prazoDoEnvio(v.data, dias) < hoje,
    });
  }
  const clientes = [...porCliente.entries()].map(([clienteId, pecas]) => {
    const ficha = fichas.get(clienteId) || {};
    pecas.sort((a, b) => String(a.data).localeCompare(String(b.data)));
    return {
      clienteId,
      nome: U.texto(ficha.nome, 80) || 'Cliente',
      whatsapp: U.texto(ficha.whatsapp, 20),
      pecas,
      totalCentavos: pecas.reduce((t, p) => t + p.valorCentavos, 0),
      desde: pecas[0].data,
    };
  });
  clientes.sort((a, b) => String(a.desde).localeCompare(String(b.desde)) || a.nome.localeCompare(b.nome));
  return { clientes };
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

/** Ela escolheu peças em aberto e quer pagar só elas agora. Devolve o endereço do pagamento (Asaas ou Mercado Pago). */
async function pagarPecas(ctx, clienteId, entrada) {
  const cfg = await lerConfig(ctx);
  if (!cfg.central.ativa) throw new ErroNegocio('central_fechada', 'Por enquanto a loja manda o pagamento pelo WhatsApp.', 403);
  const ficha = await fichaDa(ctx, clienteId);
  const perfil = await Perfis.lerPerfil(ctx, clienteId);
  if (!U.cpfValido(perfil.cpf)) throw new ErroNegocio('sem_cpf', 'Para pagar pelo site, preencha o seu CPF em Meus dados.', 409, { aba: 'perfil' });
  const vendas = await vendasDa(ctx, clienteId);
  const emAberto = vendas.filter((d) => {
    const v = d.data() || {};
    return v.pago !== true && v.brinde !== true && Number(v.valor) > 0;
  });
  const pedidas = Array.isArray(entrada && entrada.vendaIds) && entrada.vendaIds.length ? [...new Set(entrada.vendaIds)] : emAberto.map((d) => d.id);
  if (!pedidas.length) throw new ErroNegocio('sem_pecas', 'Você não tem peças esperando pagamento.', 409);
  if (!pedidas.every((id) => emAberto.some((d) => d.id === id))) throw new ErroNegocio('peca_invalida', 'Uma das peças já foi paga ou saiu da sua lista. Atualize a página e tente de novo.', 409);

  // Um pagamento aberto com exatamente essas peças (e os mesmos preços): continua nele. Com parte delas e ainda sem cobrança: refaz.
  // Antes, cancela as cobranças que não batem mais com as peças (peça apagada, preço mudou).
  const revisados = await revisarCobrancas(ctx, await Fretes.fretesDaCliente(ctx, clienteId), new Map(vendas.map((d) => [d.id, d.data() || {}])));
  const abertos = revisados.filter((f) => Fretes.ANTES_DO_PAGAMENTO.includes(f.status));
  const agora = ctx.now();
  let id = '';
  for (const f of abertos) {
    const ids = (Array.isArray(f.pecas) ? f.pecas : []).map((p) => p.id);
    if (!ids.some((x) => pedidas.includes(x))) continue;
    if (f.tipo === 'pecas' && mesmoConjunto(ids, pedidas)) {
      id = f.id;
      continue;
    }
    const pagando = f.pagamento && f.pagamento.status === 'pending' && f.pagamento.expiraEm > agora;
    if (pagando) throw new ErroNegocio('pagamento_aberto', 'Você já tem um pagamento aberto com essas peças. Termine por ele ou escolha as mesmas peças.', 409);
    await Fretes.cancelarFrete(ctx, f.id);
  }
  if (!id) id = (await Fretes.criarCobrancaPecas(ctx, { clienteId, clienteNome: ficha.nome, whatsapp: ficha.whatsapp, vendaIds: pedidas })).id;
  const email = U.emailValido(perfil.email) ? perfil.email : '';
  const r = await Fretes.pagarCobrancaPecas(ctx, id, {
    nome: U.texto(ficha.nome, 80),
    telefone: U.limparTelefone(ficha.whatsapp) || '',
    email,
    cpf: perfil.cpf,
  });
  return { url: r.url, quitado: !!r.quitado };
}

/** Confere na hora os pagamentos de peças em aberto dela (volta do Asaas/Mercado Pago para a central). */
async function conferirPagamentos(ctx, clienteId) {
  const abertos = (await Fretes.fretesDaCliente(ctx, clienteId)).filter((f) => f.status === 'aguardando_pagamento');
  for (const f of abertos.slice(0, 3)) {
    await Fretes.sincronizarPagamento(ctx, f.id, { minIntervaloMs: 4000 }).catch((e) => ctx.log.warn('Falha ao conferir pagamento da central', { motivo: U.limparParaLog(e && e.message) }));
  }
  return painel(ctx, clienteId);
}

/**
 * Peças já pagas, dentro do prazo: cria (ou reaproveita) o link de envio. Só o frete é cobrado lá.
 * Se nenhuma for escolhida, vão todas as que podem ir.
 */
async function pedirEnvio(ctx, clienteId, entrada) {
  const cfg = await lerConfig(ctx);
  if (!cfg.central.ativa) throw new ErroNegocio('central_fechada', 'Por enquanto a loja combina o envio pelo WhatsApp.', 403);
  if (!cfg.origemCep) throw new ErroNegocio('sem_origem', 'A loja ainda está configurando os envios. Fale com ela pelo WhatsApp.', 503);
  const ficha = await fichaDa(ctx, clienteId);
  const vendas = await vendasDa(ctx, clienteId);
  const fretes = await Fretes.fretesDaCliente(ctx, clienteId);
  const mapa = mapaDosFretes(fretes);
  const dias = cfg.central.prazoEnvioDias;
  const hoje = hojeEmBrasilia(ctx.now());
  const prontas = vendas.filter((d) => {
    const v = d.data() || {};
    return v.pago === true && v.brinde !== true && !mapa.enviadas.has(d.id) && !mapa.pagando.has(d.id);
  });
  const dentroDoPrazo = (d) => !dias || prazoDoEnvio(d.data().data, dias) >= hoje;
  const pedidas = Array.isArray(entrada && entrada.vendaIds) && entrada.vendaIds.length ? [...new Set(entrada.vendaIds)] : prontas.filter(dentroDoPrazo).map((d) => d.id);
  if (!pedidas.length) throw new ErroNegocio('sem_pecas', 'Você não tem peças pagas esperando envio.', 409);
  const escolhidas = pedidas.map((id) => prontas.find((d) => d.id === id));
  if (escolhidas.some((d) => !d)) throw new ErroNegocio('peca_invalida', 'Uma das peças ainda não foi paga ou já foi enviada. Atualize a página e tente de novo.', 409);
  if (escolhidas.some((d) => !dentroDoPrazo(d))) throw new ErroNegocio('prazo_vencido', 'O prazo para pedir o envio de uma das peças já passou. Fale com a loja pelo WhatsApp.', 409);

  // Lista da semana: só dá para pedir o envio enquanto a lista está recebendo pedidos (da abertura ao fechamento).
  const lista = await Listas.atual(ctx);
  if (cfg.central.listaSemanal && !Listas.recebendo(lista, ctx.now())) {
    const quando = lista && lista.abertura > ctx.now() ? ` Abre ${Listas.quando(lista.abertura)}.` : '';
    throw new ErroNegocio('envios_fechados', `Os pedidos de envio desta semana estão fechados.${quando} Suas peças pagas continuam guardadas na sacolinha.`, 409, { abertura: lista ? lista.abertura : 0 });
  }

  const abertos = fretes.filter((f) => f.tipo === 'envio' && Fretes.ANTES_DO_PAGAMENTO.includes(f.status));
  for (const f of abertos) {
    const ids = (Array.isArray(f.itens) ? f.itens : []).map((p) => p.id);
    if (mesmoConjunto(ids, pedidas)) return { link: `/f/${f.token}`, reaproveitado: true };
  }
  const agora = ctx.now();
  for (const f of abertos) {
    const ids = (Array.isArray(f.itens) ? f.itens : []).map((p) => p.id);
    if (!ids.some((id) => pedidas.includes(id))) continue;
    const pagando = f.pagamento && f.pagamento.status === 'pending' && f.pagamento.expiraEm > agora;
    if (pagando) throw new ErroNegocio('pagamento_aberto', 'Você já tem um frete aberto com essas peças. Termine por ele.', 409, { link: `/f/${f.token}` });
    await Fretes.cancelarFrete(ctx, f.id);
  }

  const caixa = cfg.caixas.find((c) => c.id === cfg.central.caixaId) || cfg.caixas[0];
  const pesoKg = Math.round(Math.min(30, cfg.central.pesoBaseKg + cfg.central.pesoPorPecaKg * pedidas.length) * 1000) / 1000;
  const soma = escolhidas.reduce((t, d) => t + Number(d.data().valor || 0), 0);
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
      itensIds: pedidas,
      pedidoPelaCliente: true,
      ...(lista ? { listaId: lista.id } : {}),
    },
  );
  return { link: `/f/${r.token}`, reaproveitado: false, lista: lista ? Listas.paraCliente(lista, ctx.now()) : null };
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

export { painel, sacolinhasAtivas, revisarCobrancas, revisarCobrancasAbertas, motivoDesatualizada, salvarPerfil, pedirFrete, pagarPecas, conferirPagamentos, pedirEnvio, preencher, cep, cpfMascarado, prazoDoEnvio, JA_PAGOS };
