/**
 * Lista da semana dos envios (src/listas.js): datas pela agenda (horário de Brasília), uma lista aberta por vez,
 * fechamento sozinho e à mão, "Salvar datas" e as regras de ordem das datas.
 */
import test from 'node:test';
import assert from 'node:assert/strict';

import * as Listas from '../src/listas.js';
import { BancoEmMemoria } from './helpers/banco-em-memoria.js';

const BRT = (iso) => Date.parse(`${iso}-03:00`);
// sexta 18/12/2026 às 20:26 em Brasília
const SEXTA = BRT('2026-12-18T20:26:00');

function ambiente({ ligada = true, agora = SEXTA } = {}) {
  const db = new BancoEmMemoria();
  const relogio = { agora };
  const ctx = { db, now: () => relogio.agora, log: { warn() {}, info() {} } };
  db.doc('ajustes/frete').set({ central: { listaSemanal: ligada } });
  return { db, ctx, relogio };
}

test('agenda padrão: fecha seg 12:00, cotações ter 21:00, pagamento qua 12:00, coleta qua 14:00 (Brasília)', () => {
  const agenda = {
    abertura: { dia: 3, hora: '15:00' },
    fechamento: { dia: 1, hora: '12:00' },
    divulgacao: { dia: 2, hora: '21:00' },
    pagamento: { dia: 3, hora: '12:00' },
    coleta: { dia: 3, hora: '14:00' },
  };
  const d = Listas.datasDaAgenda(agenda, SEXTA);
  assert.equal(d.abertura, BRT('2026-12-16T15:00:00'), 'abriu na quarta anterior');
  assert.equal(d.fechamento, BRT('2026-12-21T12:00:00'));
  assert.equal(d.divulgacao, BRT('2026-12-22T21:00:00'));
  assert.equal(d.pagamento, BRT('2026-12-23T12:00:00'));
  assert.equal(d.coleta, BRT('2026-12-23T14:00:00'));
  assert.equal(Listas.quando(d.divulgacao), 'ter 22/12 às 21:00');
  // exatamente no horário: já é a próxima semana
  assert.equal(Listas.proxima(BRT('2026-12-21T12:00:00'), agenda.fechamento), BRT('2026-12-28T12:00:00'));
});

test('desligada: não há lista; ligada: cria a da semana uma vez só e fecha sozinha no horário', async () => {
  const off = ambiente({ ligada: false });
  assert.equal(await Listas.atual(off.ctx), null);

  const { ctx, relogio } = ambiente();
  const a = await Listas.atual(ctx);
  assert.equal(a.nome, 'Semana de 22/12');
  assert.equal(a.status, 'aberta');
  const [b, c] = await Promise.all([Listas.atual(ctx), Listas.atual(ctx)]);
  assert.equal(b.id, a.id);
  assert.equal(c.id, a.id);
  assert.equal((await Listas.listar(ctx)).listas.length, 1);

  relogio.agora = BRT('2026-12-21T12:00:01');
  const nova = await Listas.atual(ctx);
  assert.equal(nova.nome, 'Semana de 29/12');
  assert.equal((await Listas.ler(ctx, a.id)).status, 'fechada');
  const l = await Listas.listar(ctx);
  assert.equal(l.atual, nova.id);
  assert.deepEqual(l.listas.map((x) => x.nome), ['Semana de 29/12', 'Semana de 22/12']);
});

test('fechar à mão: os próximos pedidos vão para a semana seguinte', async () => {
  const { ctx } = ambiente();
  const a = await Listas.atual(ctx);
  const f = await Listas.fechar(ctx, a.id);
  assert.equal(f.status, 'fechada');
  assert.equal(f.fechamento, SEXTA);
  assert.equal((await Listas.fechar(ctx, a.id)).status, 'fechada', 'fechar de novo não faz nada');
  const b = await Listas.atual(ctx);
  assert.notEqual(b.id, a.id);
  assert.equal(b.nome, 'Semana de 29/12');
  await assert.rejects(() => Listas.fechar(ctx, 'nao-existe'), (e) => e.codigo === 'nao_encontrada');
});

test('salvar datas: confere a ordem, reabre lista fechada e não deixa duas abertas', async () => {
  const { ctx } = ambiente();
  const a = await Listas.atual(ctx);
  const base = { nome: 'Semana do Natal', fechamento: a.fechamento, divulgacao: a.divulgacao, pagamento: a.pagamento, coleta: a.coleta };

  await assert.rejects(() => Listas.salvar(ctx, a.id, { ...base, divulgacao: a.fechamento - 1 }), (e) => e.codigo === 'ordem_invalida');
  await assert.rejects(() => Listas.salvar(ctx, a.id, { ...base, pagamento: a.divulgacao - 1 }), (e) => e.codigo === 'ordem_invalida');
  await assert.rejects(() => Listas.salvar(ctx, a.id, { ...base, coleta: 'amanhã' }), (e) => e.codigo === 'data_invalida');
  await assert.rejects(() => Listas.salvar(ctx, a.id, { ...base, nome: '' }), (e) => e.codigo === 'sem_nome');

  const s = await Listas.salvar(ctx, a.id, { ...base, divulgacao: a.divulgacao + 3600000 });
  assert.equal(s.nome, 'Semana do Natal');
  assert.equal(s.divulgacao, a.divulgacao + 3600000);
  assert.equal(s.status, 'aberta');

  // fechamento no passado = fecha
  const fechada = await Listas.salvar(ctx, a.id, { ...base, fechamento: SEXTA - 1000 });
  assert.equal(fechada.status, 'fechada');
  // com a seguinte aberta, não dá para reabrir esta
  const b = await Listas.atual(ctx);
  await assert.rejects(() => Listas.salvar(ctx, a.id, base), (e) => e.codigo === 'outra_aberta');
  await Listas.fechar(ctx, b.id);
  assert.equal((await Listas.salvar(ctx, a.id, base)).status, 'aberta', 'sem outra aberta, reabre');
});

test('a cliente vê se a cotação já saiu e se o prazo do pagamento passou', () => {
  const l = { nome: 'Semana de 22/12', fechamento: 10, divulgacao: 20, pagamento: 30, coleta: 40 };
  assert.deepEqual(Listas.paraCliente({ ...l, status: 'aberta' }, 15), { ...l, abertura: 0, recebendo: false, liberada: false, atrasada: false });
  assert.equal(Listas.paraCliente({ ...l, status: 'aberta' }, 5).recebendo, true);
  assert.equal(Listas.paraCliente(l, 20).liberada, true);
  assert.equal(Listas.paraCliente(l, 31).atrasada, true);
  assert.equal(Listas.paraCliente(null, 1), null);
});

test('abertura: fora da janela a lista não recebe pedidos; salvar sem abertura mantém a que estava', async () => {
  const { ctx, relogio } = ambiente({ agora: BRT('2026-12-21T13:00:00') }); // segunda depois do fechamento
  const a = await Listas.atual(ctx);
  assert.equal(a.abertura, BRT('2026-12-23T15:00:00'));
  assert.equal(Listas.recebendo(a, ctx.now()), false);
  assert.equal(Listas.paraCliente(a, ctx.now()).recebendo, false);
  relogio.agora = BRT('2026-12-23T15:00:00');
  assert.equal(Listas.recebendo(await Listas.ler(ctx, a.id), ctx.now()), true);
  const s = await Listas.salvar(ctx, a.id, { nome: a.nome, fechamento: a.fechamento, divulgacao: a.divulgacao, pagamento: a.pagamento, coleta: a.coleta });
  assert.equal(s.abertura, a.abertura);
  await assert.rejects(() => Listas.salvar(ctx, a.id, { ...s, abertura: a.fechamento }), (e) => e.codigo === 'ordem_invalida');
});
