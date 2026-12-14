/**
 * Pagamento pela fatura do Asaas (Pix, crédito e débito escolhidos pela cliente), contra o simulador do Asaas.
 * A conta real do Asaas não foi usada: estes testes provam a nossa parte (valores, validações, segurança, conciliação).
 */
import test from 'node:test';
import assert from 'node:assert/strict';

import * as Fretes from '../src/fretes.js';
import * as AS from '../src/asaas.js';
import * as Cred from '../src/credenciais.js';
import { ErroNegocio, normalizarConfig, lerCredenciais } from '../src/dados.js';
import { limparParaLog } from '../src/util.js';
import { criarAmbiente, dadosCliente } from './helpers/ambiente.js';

const ADMIN = { email: 'equipe@exemplo.com' };
const CEP_SP = '01310100';
const OPCOES = { config: { provedorPagamento: 'asaas' } };

async function comAmbiente(fn, opcoes = OPCOES) {
  const env = await criarAmbiente(opcoes);
  try {
    await fn(env);
  } finally {
    await env.parar();
  }
}

async function rejeita(promessa, codigo) {
  try {
    await promessa;
  } catch (e) {
    assert.ok(e instanceof ErroNegocio, `esperava ErroNegocio, veio: ${e && e.stack}`);
    assert.equal(e.codigo, codigo, e.message);
    return e;
  }
  assert.fail('deveria ter falhado');
  return null;
}

function semearVendas(env) {
  env.db.gravar('vendas/v1', { data: '2026-10-10', clienteId: 'c1', peca: 'Vestido azul', valor: 59.9, pago: false, criadaEm: 1 });
  env.db.gravar('vendas/v2', { data: '2026-10-10', clienteId: 'c1', peca: 'Blusa listrada', valor: 39.9, pago: false, criadaEm: 2 });
  env.db.gravar('vendas/v4', { data: '2026-10-10', clienteId: 'c2', peca: 'Calça da outra', valor: 80, pago: false, criadaEm: 4 });
}

const novo = (env, extra = {}) => Fretes.criarFrete(env.ctx, ADMIN, { clienteNome: 'Maria da Silva', whatsapp: '47999998888', caixaId: 'p', pesoKg: '0,8', ...extra });
const novoComPecas = (env, vendaIds = ['v1', 'v2']) => novo(env, { clienteId: 'c1', vendaIds });

async function ateFatura(env, { comPecas = false, opcaoIndex = 0 } = {}) {
  const f = comPecas ? await novoComPecas(env) : await novo(env);
  const cot = await Fretes.cotar(env.ctx, f.token, CEP_SP);
  const op = cot.opcoes[opcaoIndex];
  const vis = await Fretes.pagar(env.ctx, f.token, { opcaoId: op.id, ...dadosCliente() });
  return { ...f, op, vis };
}

const aviso = (env, corpo, token = env.mocks.asToken) => Fretes.tratarWebhookAsaas(env.ctx, { headers: token === null ? {} : { 'asaas-access-token': token }, body: corpo });

test('com o Asaas ativo, todo link usa a fatura (Pix, crédito e débito), mesmo sem peças', () => comAmbiente(async (env) => {
  const f = await novo(env);
  assert.equal(env.db.ler(`fretes/${f.id}`).forma, 'checkout');
}));

test('fatura: cobra o total (peças + frete), cria a cliente, usa billingType UNDEFINED e não manda segredo nem Bearer', () => comAmbiente(async (env) => {
  semearVendas(env);
  const f = await ateFatura(env, { comPecas: true });
  const total = 9980 + f.op.precoCentavos;
  const pag = env.mocks.ultimaFatura();
  assert.equal(Math.round(pag.value * 100), total);
  assert.equal(pag.billingType, 'UNDEFINED');
  assert.equal(pag.externalReference, `DPE-${f.id}`);
  assert.match(pag.dueDate, /^\d{4}-\d{2}-\d{2}$/);
  const cli = [...env.mocks.asClientes.values()];
  assert.equal(cli.length, 1);
  assert.equal(cli[0].cpfCnpj, '11144477735');

  const chamadas = env.mocks.chamadas.filter((c) => c.servico === 'asaas');
  assert.ok(chamadas.length >= 3);
  for (const c of chamadas) {
    assert.equal(c.headers.access_token, env.mocks.asChave);
    assert.equal(c.headers.authorization, undefined, 'o Asaas não usa Bearer');
    assert.match(c.headers['user-agent'], /DelasPraElas/);
  }

  const doc = env.db.ler(`fretes/${f.id}`);
  assert.equal(doc.status, 'aguardando_pagamento');
  assert.equal(doc.pagamento.provedor, 'asaas');
  assert.equal(doc.pagamento.tipo, 'checkout');
  assert.equal(doc.pagamento.id, pag.id);
  assert.equal(doc.pagamento.valorCentavos, total);
  assert.equal(doc.servico.precoCentavos, f.op.precoCentavos, 'a etiqueta continua comprada só com o preço do frete');
  assert.equal(doc.pagamento.expiraEm, AS.fimDoDia(pag.dueDate), 'a validade é o fim do dia do vencimento (Brasília)');
  assert.ok(doc.pagamento.expiraEm > env.relogio.t);

  assert.equal(f.vis.checkout.provedor, 'asaas');
  assert.equal(f.vis.checkout.url, pag.invoiceUrl);
  assert.equal(f.vis.checkout.valorCentavos, total);
  assert.ok(!JSON.stringify(f.vis).includes('DPE-'), 'nada interno na visão da cliente');
  assert.ok(!JSON.stringify(env.logs).includes(env.mocks.asChave), 'a chave nunca vai para o log');
}));

test('fatura: a mesma cliente (CPF) não é cadastrada duas vezes no Asaas', () => comAmbiente(async (env) => {
  await ateFatura(env);
  await ateFatura(env);
  assert.equal(env.mocks.asClientes.size, 1);
}));

test('fatura: repetir a escolha reaproveita; trocar o frete exclui a fatura antiga e cria outra', () => comAmbiente(async (env) => {
  const f = await novo(env);
  const cot = await Fretes.cotar(env.ctx, f.token, CEP_SP);
  const a = await Fretes.pagar(env.ctx, f.token, { opcaoId: cot.opcoes[0].id, ...dadosCliente() });
  const b = await Fretes.pagar(env.ctx, f.token, { opcaoId: cot.opcoes[0].id, ...dadosCliente() });
  assert.equal(env.mocks.asPagamentos.size, 1);
  assert.equal(b.checkout.url, a.checkout.url);

  const c = await Fretes.pagar(env.ctx, f.token, { opcaoId: cot.opcoes[1].id, ...dadosCliente() });
  assert.equal(env.mocks.asPagamentos.size, 2);
  assert.notEqual(c.checkout.url, a.checkout.url);
  const antigo = [...env.mocks.asPagamentos.values()][0];
  assert.equal(antigo.deleted, true, 'a fatura antiga saiu do ar');
}));

test('fatura: Asaas fora do ar não deixa o link preso e avisa a loja', () => comAmbiente(async (env) => {
  const f = await novo(env);
  const cot = await Fretes.cotar(env.ctx, f.token, CEP_SP);
  env.mocks.falhas.asaas = 1;
  await rejeita(Fretes.pagar(env.ctx, f.token, { opcaoId: cot.opcoes[0].id, ...dadosCliente() }), 'pagamento_indisponivel');
  const doc = env.db.ler(`fretes/${f.id}`);
  assert.ok(!doc.pagando, 'a reserva é liberada');
  assert.match(doc.alerta.texto, /Asaas/);
  const v = await Fretes.pagar(env.ctx, f.token, { opcaoId: cot.opcoes[0].id, ...dadosCliente() });
  assert.ok(v.checkout.url);
}));

test('fatura: valor devolvido diferente do total é recusado e a cobrança é excluída', () => comAmbiente(async (env) => {
  const f = await novo(env);
  const cot = await Fretes.cotar(env.ctx, f.token, CEP_SP);
  env.mocks.asValorErrado = true;
  await rejeita(Fretes.pagar(env.ctx, f.token, { opcaoId: cot.opcoes[0].id, ...dadosCliente() }), 'pagamento_divergente');
  assert.equal(env.mocks.ultimaFatura().deleted, true);
  assert.equal(env.db.ler(`fretes/${f.id}`).status, 'criado');
}));

test('fatura: endereço fora do Asaas (golpe) nunca chega à cliente', () => comAmbiente(async (env) => {
  const f = await novo(env);
  const cot = await Fretes.cotar(env.ctx, f.token, CEP_SP);
  env.mocks.asFaturaEstranha = true;
  await rejeita(Fretes.pagar(env.ctx, f.token, { opcaoId: cot.opcoes[0].id, ...dadosCliente() }), 'pagamento_indisponivel');
  assert.equal(env.db.ler(`fretes/${f.id}`).status, 'criado');
}));

test('endereço da fatura: só https e só asaas.com / sandbox.asaas.com', () => {
  assert.equal(AS.enderecoDaFatura('https://www.asaas.com/i/abc123'), 'https://www.asaas.com/i/abc123');
  assert.equal(AS.enderecoDaFatura('https://sandbox.asaas.com/i/abc'), 'https://sandbox.asaas.com/i/abc');
  for (const ruim of ['http://www.asaas.com/i/a', 'https://asaas.com.golpe.com/i/a', 'https://golpe.com/asaas.com', 'https://user:senha@www.asaas.com/i/a', 'https://www.asaas.com:8443/i/a', 'https://xasaas.com/i/a', 'javascript:alert(1)', '', null, undefined]) {
    assert.equal(AS.enderecoDaFatura(ruim), '', String(ruim));
  }
});

test('consulta: identificador fora do formato pay_… nunca vira caminho de rede', () => comAmbiente(async (env) => {
  const antes = env.mocks.chamadas.length;
  for (const ruim of ['../customers', 'pay_1/../../x', '', 'pay', 'pay_1?x=1', 'pay 1', 'a'.repeat(81)]) {
    const r = await AS.consultarPagamento(env.ctx, { apiKey: env.mocks.asChave, ambiente: 'sandbox' }, ruim);
    assert.equal(r.ok, false, ruim);
  }
  assert.equal(env.mocks.chamadas.length, antes);
}));

test('status do Asaas viram os status internos', () => {
  const mapa = { PENDING: 'pending', AWAITING_RISK_ANALYSIS: 'pending', CONFIRMED: 'approved', RECEIVED: 'approved', OVERDUE: 'expired', REFUNDED: 'refunded', CHARGEBACK_REQUESTED: 'refunded', DELETED: 'cancelled', DESCONHECIDO: 'pending' };
  for (const [de, para] of Object.entries(mapa)) assert.equal(AS.mapearStatus(de), para, de);
});

test('datas: vencimento em Brasília e validade até o fim do dia', () => {
  assert.equal(AS.dataBrasilia(Date.parse('2026-12-14T02:30:00Z')), '2026-12-13', '23:30 em Brasília ainda é dia 13');
  assert.equal(AS.dataBrasilia(Date.parse('2026-12-14T03:00:00Z')), '2026-12-14');
  assert.equal(AS.fimDoDia('2026-12-13'), Date.parse('2026-12-14T02:59:59Z'));
});

/* --------------------------------------------------------------- aviso (webhook) */

test('aviso: sem token, com token errado ou sem token salvo é recusado', () => comAmbiente(async (env) => {
  const f = await ateFatura(env);
  const pag = env.mocks.pagarFatura(env.mocks.ultimaFatura().id);
  const corpo = env.mocks.avisoAsaas('PAYMENT_CONFIRMED', pag);
  assert.equal((await aviso(env, corpo, null)).http, 401);
  assert.equal((await aviso(env, corpo, 'token-errado-token-errado-token-errado-xx')).http, 401);
  assert.equal(env.db.ler(`fretes/${f.id}`).status, 'aguardando_pagamento');

  const dados = env.db.ler('privado/credenciais');
  env.db.gravar('privado/credenciais', { ...dados, asaas: { ...dados.asaas, webhookToken: '' } });
  assert.equal((await aviso(env, corpo)).http, 503);
}));

test('aviso confirmado: frete pago, peças marcadas como pagas, reenvio não muda nada', () => comAmbiente(async (env) => {
  semearVendas(env);
  const f = await ateFatura(env, { comPecas: true });
  const pag = env.mocks.pagarFatura(env.mocks.ultimaFatura().id);
  const r = await aviso(env, env.mocks.avisoAsaas('PAYMENT_CONFIRMED', pag));
  assert.equal(r.http, 200);
  const doc = env.db.ler(`fretes/${f.id}`);
  assert.equal(doc.status, 'pago');
  assert.equal(doc.pagamento.status, 'approved');
  assert.equal(env.db.ler('vendas/v1').pago, true);
  assert.equal(env.db.ler('vendas/v2').pago, true);
  assert.equal(env.db.ler('vendas/v4').pago, false, 'peça de outra cliente não é tocada');

  pag.status = 'RECEIVED'; // o Asaas manda também o "recebido" dias depois
  await aviso(env, env.mocks.avisoAsaas('PAYMENT_RECEIVED', pag));
  const depois = env.db.ler(`fretes/${f.id}`);
  assert.equal(depois.status, 'pago');
  assert.equal(depois.alerta, null);
  assert.equal(depois.pagamento.pagoEm, doc.pagamento.pagoEm);
}));

test('aviso: o corpo não é confiável — quem manda é o que o Asaas responde na consulta', () => comAmbiente(async (env) => {
  const f = await ateFatura(env);
  const pag = env.mocks.ultimaFatura(); // continua PENDING no Asaas
  const mentira = { ...env.mocks.avisoAsaas('PAYMENT_CONFIRMED', pag), payment: { id: pag.id, status: 'CONFIRMED', value: 0.01, externalReference: pag.externalReference } };
  const r = await aviso(env, mentira);
  assert.equal(r.http, 200);
  assert.equal(env.db.ler(`fretes/${f.id}`).status, 'aguardando_pagamento');
}));

test('aviso: eventos que não são de cobrança, ids estranhos e cobranças desconhecidas são ignorados sem erro', () => comAmbiente(async (env) => {
  await ateFatura(env);
  assert.equal((await aviso(env, { id: 'e1', event: 'CHECKOUT_PAID', payment: { id: 'pay_1' } })).http, 200);
  assert.equal((await aviso(env, { id: 'e2', event: 'PAYMENT_CONFIRMED', payment: { id: '../../etc/passwd' } })).http, 200);
  assert.equal((await aviso(env, { id: 'e3', event: 'PAYMENT_CONFIRMED', payment: { id: 'pay_naoexiste' } })).http, 200);
  assert.equal((await aviso(env, { id: 'e4', event: 'PAYMENT_CONFIRMED' })).http, 200);
  assert.equal((await aviso(env, {})).http, 200);
  assert.equal(env.mocks.chamadas.filter((c) => c.servico === 'asaas' && /passwd/.test(c.caminho)).length, 0, 'id inválido nem sai para a rede');
}));

test('aviso: falha de rede ao consultar pede reenvio (503); erro definitivo responde 200 para não travar a fila do Asaas', () => comAmbiente(async (env) => {
  await ateFatura(env);
  const pag = env.mocks.pagarFatura(env.mocks.ultimaFatura().id);
  const corpo = env.mocks.avisoAsaas('PAYMENT_CONFIRMED', pag);

  const fetchOriginal = env.ctx.fetch;
  env.ctx.fetch = async () => {
    throw new Error('sem rede');
  };
  assert.equal((await aviso(env, corpo)).http, 503, 'rede caiu: o Asaas deve reenviar');
  env.ctx.fetch = fetchOriginal;

  const dados = env.db.ler('privado/credenciais');
  env.db.gravar('privado/credenciais', { ...dados, asaas: { ...dados.asaas, apiKey: '$aact_hmlg_chave-errada-chave-errada-chave-errada' } });
  assert.equal((await aviso(env, corpo)).http, 200, '401 do Asaas é definitivo');
}));

/* ----------------------------------------------------------- conferência e casos de dinheiro */

test('sem aviso: a página da cliente e a rotina percebem o pagamento (busca pela referência)', () => comAmbiente(async (env) => {
  const f = await ateFatura(env);
  env.mocks.pagarFatura(env.mocks.ultimaFatura().id);
  const v = await Fretes.consultarStatus(env.ctx, f.token);
  assert.equal(v.status, 'pago');

  const g = await ateFatura(env);
  env.mocks.pagarFatura(env.mocks.ultimaFatura().id, { status: 'RECEIVED' });
  env.avancar(10 * 60 * 1000);
  const r = await Fretes.rotina(env.ctx);
  assert.ok(r.pagamentos >= 1);
  assert.equal(env.db.ler(`fretes/${g.id}`).status, 'pago');
}));

test('valor pago diferente do total vira aviso, não pagamento (e não marca peças)', () => comAmbiente(async (env) => {
  semearVendas(env);
  const f = await ateFatura(env, { comPecas: true });
  const pag = env.mocks.pagarFatura(env.mocks.ultimaFatura().id, { valor: 1 });
  await aviso(env, env.mocks.avisoAsaas('PAYMENT_CONFIRMED', pag));
  const doc = env.db.ler(`fretes/${f.id}`);
  assert.equal(doc.status, 'aguardando_pagamento');
  assert.match(doc.alerta.texto, /não confere/);
  assert.match(doc.alerta.texto, /Asaas/);
  assert.equal(env.db.ler('vendas/v1').pago, false);
}));

test('estorno depois do pagamento é registrado com o nome certo do provedor', () => comAmbiente(async (env) => {
  const f = await ateFatura(env);
  const pag = env.mocks.pagarFatura(env.mocks.ultimaFatura().id);
  await aviso(env, env.mocks.avisoAsaas('PAYMENT_CONFIRMED', pag));
  pag.status = 'REFUNDED';
  await aviso(env, env.mocks.avisoAsaas('PAYMENT_REFUNDED', pag));
  const doc = env.db.ler(`fretes/${f.id}`);
  assert.equal(doc.pagamento.status, 'refunded');
  assert.match(doc.alerta.texto, /estornado.*Asaas/);
}));

test('cobrança vencida (OVERDUE) não encerra nada; depois da validade a cliente gera outra fatura', () => comAmbiente(async (env) => {
  const f = await ateFatura(env);
  const antiga = env.mocks.pagarFatura(env.mocks.ultimaFatura().id, { status: 'OVERDUE' });
  await aviso(env, env.mocks.avisoAsaas('PAYMENT_OVERDUE', antiga));
  assert.equal(env.db.ler(`fretes/${f.id}`).pagamento.status, 'pending');

  env.avancar(3 * 86400000);
  const cot = await Fretes.cotar(env.ctx, f.token, CEP_SP);
  const v = await Fretes.pagar(env.ctx, f.token, { opcaoId: cot.opcoes[0].id, ...dadosCliente() });
  assert.ok(v.checkout);
  assert.equal(env.mocks.asPagamentos.size, 2);
  assert.notEqual(env.db.ler(`fretes/${f.id}`).pagamento.id, antiga.id);
}));

test('segundo pagamento aprovado do mesmo link vira aviso de duplicidade', () => comAmbiente(async (env) => {
  const f = await ateFatura(env);
  const primeira = env.mocks.pagarFatura(env.mocks.ultimaFatura().id);
  await aviso(env, env.mocks.avisoAsaas('PAYMENT_CONFIRMED', primeira));
  // outra cobrança do Asaas com a mesma referência, paga por fora do nosso fluxo
  const outra = { ...primeira, id: 'pay_0000000000009999', status: 'CONFIRMED' };
  env.mocks.asPagamentos.set(outra.id, outra);
  // o "pagamento do frete" passou para pago; a cobrança de fora só chega por aviso/consulta direta
  const dados = env.db.ler(`fretes/${f.id}`);
  assert.equal(dados.status, 'pago');
  await aviso(env, env.mocks.avisoAsaas('PAYMENT_CONFIRMED', outra));
  const depois = env.db.ler(`fretes/${f.id}`);
  assert.match(depois.alerta.texto, /duplicidade/);
  assert.match(depois.alerta.texto, /Asaas/);
}));

test('cancelar o link exclui a fatura; pagamento que chegar depois vira aviso', () => comAmbiente(async (env) => {
  semearVendas(env);
  const f = await ateFatura(env, { comPecas: true });
  const pag = env.mocks.ultimaFatura();
  await Fretes.cancelarFrete(env.ctx, f.id);
  assert.equal(pag.deleted, true);
  assert.equal(env.db.ler(`fretes/${f.id}`).status, 'cancelado');

  pag.deleted = false; // pior caso: a exclusão não pegou e a cliente pagou mesmo assim
  env.mocks.pagarFatura(pag.id);
  await aviso(env, env.mocks.avisoAsaas('PAYMENT_CONFIRMED', pag));
  const doc = env.db.ler(`fretes/${f.id}`);
  assert.equal(doc.status, 'cancelado');
  assert.match(doc.alerta.texto, /cancelado/);
  assert.equal(env.db.ler('vendas/v1').pago, false);
}));

test('pagamento do Mercado Pago com a mesma referência não vale em frete do Asaas (provedores não se misturam)', () => comAmbiente(async (env) => {
  const f = await ateFatura(env);
  const total = env.db.ler(`fretes/${f.id}`).pagamento.valorCentavos;
  env.mocks.pagamentos.set('555', { id: 555, status: 'approved', status_detail: 'accredited', transaction_amount: total / 100, external_reference: `DPE-${f.id}`, payment_method_id: 'visa', payment_type_id: 'credit_card' });
  const r = await Fretes.tratarWebhookMp(env.ctx, { headers: env.mocks.assinar('555'), query: { 'data.id': '555' }, body: { type: 'payment', data: { id: '555' } } });
  assert.equal(r.http, 200);
  assert.equal(env.db.ler(`fretes/${f.id}`).status, 'aguardando_pagamento');
  assert.equal(env.mocks.chamadas.filter((c) => c.servico === 'mercadopago' && c.caminho.endsWith('/v1/payments/555')).length, 1, 'o pagamento foi mesmo consultado e recusado pela regra');
}));

test('trocar para o Mercado Pago nos ajustes não derruba links já criados no Asaas', () => comAmbiente(async (env) => {
  const f = await ateFatura(env);
  env.db.gravar('ajustes/frete', { ...env.db.ler('ajustes/frete'), provedorPagamento: 'mercadopago' });
  const pag = env.mocks.pagarFatura(env.mocks.ultimaFatura().id);
  const v = await Fretes.consultarStatus(env.ctx, f.token);
  assert.equal(v.status, 'pago');
  assert.equal(env.db.ler(`fretes/${f.id}`).pagamento.provedor, 'asaas');
  assert.ok(pag);
}));

/* ------------------------------------------------------------------ configuração e chaves */

test('configuração: provedor padrão é o Asaas; só "mercadopago" muda', () => {
  assert.equal(normalizarConfig({}).provedorPagamento, 'asaas');
  assert.equal(normalizarConfig({ provedorPagamento: 'mercadopago' }).provedorPagamento, 'mercadopago');
  assert.equal(normalizarConfig({ provedorPagamento: '<script>' }).provedorPagamento, 'asaas');
});

test('chaves: valida formato, deduz o ambiente pela chave, nunca devolve o valor e remove quando pedido', () => comAmbiente(async (env) => {
  await rejeita(Cred.salvar(env.ctx, { asaas: { apiKey: 'qualquer-coisa' } }), 'token_invalido');
  await rejeita(Cred.salvar(env.ctx, { asaas: { apiKey: '$aact_prod_curta' } }), 'token_invalido');
  await rejeita(Cred.salvar(env.ctx, { asaas: { apiKey: '$aact_hmlg_abc def ghi jkl mno pqr stu vwx' } }), 'token_invalido');
  await rejeita(Cred.salvar(env.ctx, { asaas: { webhookToken: 'curto' } }), 'segredo_invalido');
  await rejeita(Cred.salvar(env.ctx, { asaas: { webhookToken: 'tem espaço no meio do token aqui tem espaço' } }), 'token_invalido');

  const prod = '$aact_prod_000MzkwODA2MWY2OGM3MWRlMDU2NWM3MzJlNzZmNGZhZGY6OjAw';
  const st = await Cred.salvar(env.ctx, { asaas: { apiKey: `  ${prod}\n`, webhookToken: 'a'.repeat(40) } });
  assert.equal(st.asaas.configurado, true);
  assert.equal(st.asaas.ambiente, 'producao');
  assert.equal(st.asaas.webhookConfigurado, true);
  assert.equal(st.asaas.final, `…${prod.slice(-4)}`);
  assert.ok(!JSON.stringify(st).includes(prod), 'o status não devolve a chave');
  assert.ok(!JSON.stringify(st).includes('a'.repeat(40)));

  const c = await lerCredenciais(env.ctx);
  assert.equal(c.asaas.apiKey, prod);

  const teste = await Cred.salvar(env.ctx, { asaas: { apiKey: env.mocks.asChave } });
  assert.equal(teste.asaas.ambiente, 'sandbox', 'chave $aact_hmlg_ é de teste');

  const st2 = await Cred.salvar(env.ctx, { remover: ['asaasChave', 'asaasWebhook'] });
  assert.equal(st2.asaas.configurado, false);
  assert.equal(st2.asaas.webhookConfigurado, false);
}));

test('testar conexões: chave certa conecta; chave errada vira mensagem clara', () => comAmbiente(async (env) => {
  const ok = await Cred.testar(env.ctx);
  assert.equal(ok.asaas.ok, true, ok.asaas.mensagem);
  assert.match(ok.asaas.mensagem, /teste/);

  const dados = env.db.ler('privado/credenciais');
  env.db.gravar('privado/credenciais', { ...dados, asaas: { ...dados.asaas, apiKey: '$aact_hmlg_chave-errada-chave-errada-chave-errada' } });
  const ruim = await Cred.testar(env.ctx);
  assert.equal(ruim.asaas.ok, false);
  assert.match(ruim.asaas.mensagem, /recusou a chave/);
}));

test('log: chaves $aact_ são escondidas', () => {
  const t = limparParaLog('erro com $aact_prod_000MzkwODA2MWY2OGM3MWRlMDU2NWM3MzJlNzZm e mais');
  assert.ok(!t.includes('000Mzkw'));
  assert.match(t, /\$aact_\[oculto\]/);
});
