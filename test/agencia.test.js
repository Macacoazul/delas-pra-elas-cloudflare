/**
 * Ponto de postagem (agency): transportadoras como a Jadlog e a Total Express só aceitam a etiqueta com o ponto onde
 * o pacote vai ser deixado. O simulador do Melhor Envio passa a exigir isso para a Jadlog quando `exigirAgencia` está ligado.
 */
import test from 'node:test';
import assert from 'node:assert/strict';

import * as Fretes from '../src/fretes.js';
import * as ME from '../src/melhor-envio.js';
import { ErroNegocio, lerConfig } from '../src/dados.js';
import { acoes } from '../src/acoes.js';
import { criarAmbiente, dadosCliente } from './helpers/ambiente.js';

const ADMIN = { email: 'equipe@exemplo.com' };
const CEP_SP = '01310100';

async function comAmbiente(fn) {
  const env = await criarAmbiente();
  env.mocks.exigirAgencia = true;
  try {
    await fn(env);
  } finally {
    await env.parar();
  }
}

/** Frete pago com a opção da transportadora pedida (por padrão a Jadlog .Package). */
async function atePago(env, empresa = 'Jadlog') {
  const f = await Fretes.criarFrete(env.ctx, ADMIN, { clienteNome: 'Maria da Silva', whatsapp: '47999998888', caixaId: 'p', pesoKg: '0,8' });
  const cot = await Fretes.cotar(env.ctx, f.token, CEP_SP);
  const op = cot.opcoes.find((o) => o.empresa === empresa);
  await Fretes.pagar(env.ctx, f.token, { opcaoId: op.id, ...dadosCliente() });
  env.mocks.aprovar(env.db.ler(`fretes/${f.id}`).pagamento.id);
  await Fretes.sincronizarPagamento(env.ctx, f.id, {});
  return f;
}

async function rejeita(promessa, codigo) {
  try {
    await promessa;
  } catch (e) {
    assert.ok(e instanceof ErroNegocio, String(e && e.stack));
    assert.equal(e.codigo, codigo, e.message);
    return e;
  }
  assert.fail('deveria ter falhado');
  return null;
}

test('a cotação guarda o número da transportadora no frete', () => comAmbiente(async (env) => {
  const f = await atePago(env);
  assert.equal(env.db.ler(`fretes/${f.id}`).servico.empresaId, 2);
}));

test('sem ponto de postagem: a etiqueta não é comprada e a mensagem explica o que fazer', () => comAmbiente(async (env) => {
  const f = await atePago(env);
  const saldo = env.mocks.saldo;
  const e = await rejeita(Fretes.gerarEtiqueta(env.ctx, f.id), 'etiqueta_falhou');
  assert.match(e.message, /Jadlog pede o ponto/);
  assert.match(e.message, /Escolher ponto de postagem/);
  const doc = env.db.ler(`fretes/${f.id}`);
  assert.equal(doc.status, 'pago');
  assert.equal(doc.etiqueta.trava, null, 'a trava é solta');
  assert.equal(env.mocks.saldo, saldo, 'nada saiu da carteira');
}));

test('lista os pontos da transportadora no estado de quem envia, os da cidade primeiro e sem os fechados', () => comAmbiente(async (env) => {
  const f = await atePago(env);
  // a cidade de quem envia passa a ser Camboriú
  const cfg = env.db.ler('ajustes/frete');
  env.db.gravar('ajustes/frete', { ...cfg, remetente: { ...cfg.remetente, cidade: 'Camboriu' } });
  const r = await Fretes.agenciasDoFrete(env.ctx, f.id);
  assert.equal(r.empresaId, 2);
  assert.equal(r.uf, 'SC');
  assert.deepEqual(r.agencias.map((a) => a.id), [902, 901], 'Camboriú (sem acento também casa) primeiro; fechada e de outro estado fora');
  assert.equal(r.agencias[0].naMinhaCidade, true);
  assert.equal(r.escolhida, null);
  assert.deepEqual(env.mocks.consultasAgencias.at(-1), { company: '2', country: 'BR', state: 'SC' });
}));

test('escolher o ponto salva por transportadora e a próxima etiqueta sai com ele', () => comAmbiente(async (env) => {
  const f = await atePago(env);
  await rejeita(Fretes.gerarEtiqueta(env.ctx, f.id), 'etiqueta_falhou');
  await Fretes.escolherAgencia(env.ctx, { empresaId: 2, agenciaId: 902, nome: 'Jadlog Camboriú Centro' });
  assert.deepEqual((await lerConfig(env.ctx)).agencias, { 2: { id: 902, nome: 'Jadlog Camboriú Centro' } });
  assert.equal((await Fretes.agenciasDoFrete(env.ctx, f.id)).escolhida, 902);

  const r = await Fretes.gerarEtiqueta(env.ctx, f.id);
  assert.equal(r.ok, true);
  assert.equal(env.mocks.ultimoCarrinho.agency, 902);
  assert.equal(env.db.ler(`fretes/${f.id}`).status, 'etiqueta');

  // o próximo frete da mesma transportadora já sai sem perguntar
  const g = await atePago(env);
  assert.equal((await Fretes.gerarEtiqueta(env.ctx, g.id)).ok, true);
}));

test('Correios não recebe ponto de postagem (não precisa)', () => comAmbiente(async (env) => {
  await Fretes.escolherAgencia(env.ctx, { empresaId: 2, agenciaId: 902, nome: 'x' });
  const f = await atePago(env, 'Correios');
  assert.equal((await Fretes.gerarEtiqueta(env.ctx, f.id)).ok, true);
  assert.equal(env.mocks.ultimoCarrinho.agency, undefined);
}));

test('frete antigo sem o número da transportadora: pergunta ao Melhor Envio e guarda', () => comAmbiente(async (env) => {
  const f = await atePago(env);
  const doc = env.db.ler(`fretes/${f.id}`);
  const { empresaId, ...semEmpresa } = doc.servico;
  assert.equal(empresaId, 2);
  env.db.gravar(`fretes/${f.id}`, { ...doc, servico: semEmpresa });
  const r = await Fretes.agenciasDoFrete(env.ctx, f.id);
  assert.equal(r.empresaId, 2);
  assert.equal(env.db.ler(`fretes/${f.id}`).servico.empresaId, 2);
}));

test('Ajustes não apagam o ponto salvo; valores inválidos são recusados', () => comAmbiente(async (env) => {
  await Fretes.escolherAgencia(env.ctx, { empresaId: 2, agenciaId: 902, nome: 'Centro' });
  const cfg = await lerConfig(env.ctx);
  await acoes.salvarAjustes(env.ctx, ADMIN, { ...cfg, agencias: {} });
  assert.deepEqual((await lerConfig(env.ctx)).agencias, { 2: { id: 902, nome: 'Centro' } });
  for (const ruim of [{ empresaId: 'x', agenciaId: 1 }, { empresaId: 2, agenciaId: -1 }, { empresaId: 2 }, {}]) {
    await rejeita(Fretes.escolherAgencia(env.ctx, ruim), 'parametro_invalido');
  }
}));

test('reconhece a recusa por falta de agência no texto do Melhor Envio', () => {
  assert.equal(ME.faltaAgencia('O Melhor Envio não aceitou os dados: O campo agência é obrigatório. | agency: O campo agência é obrigatório.'), true);
  assert.equal(ME.faltaAgencia('Saldo insuficiente'), false);
});

test('montarCarrinho só manda agency com um número válido', () => {
  const base = {
    servicoId: 3,
    remetente: { nome: 'A', documento: '11144477735', cep: '88340000', uf: 'SC' },
    destinatario: { nome: 'B', documento: '11144477735', cep: '01310100', uf: 'SP' },
    caixa: { alturaCm: 1, larguraCm: 1, comprimentoCm: 1 },
    pesoKg: 1,
  };
  assert.equal(ME.montarCarrinho({ ...base, agencia: 902 }).agency, 902);
  for (const ruim of [null, undefined, 0, -3, '902', 1.5]) assert.equal(ME.montarCarrinho({ ...base, agencia: ruim }).agency, undefined, String(ruim));
});
