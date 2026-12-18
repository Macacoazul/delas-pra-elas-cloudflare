/** Textos do app (WhatsApp e relatórios), agrupamento do dia e fechamento da live. */
import test from 'node:test';
import assert from 'node:assert/strict';

import { agruparPorCliente, mensagemDaLive, comprasDaCliente, mensagemHistorico, relatorioDoDia, relatorioGeral, fechamentoDaLive, numeroDoWhatsapp, linkDoWhatsapp } from '../app/mensagens.js';
import { calcResumo } from '../app/util.js';

const DIA = '2026-12-14';
const ana = { id: 'c1', nome: 'Ana Souza', whatsapp: '(47) 99999-8888', preExistente: true };
const bia = { id: 'c2', nome: 'Bia Lima', whatsapp: '' };
const clientePorId = { c1: ana, c2: bia };
const vendas = [
  { id: 'v1', data: DIA, clienteId: 'c1', codigo: '10', peca: 'Vestido', valor: 50, pago: true, criadaEm: 1 },
  { id: 'v2', data: DIA, clienteId: 'c1', codigo: '11', peca: 'Blusa', valor: 30, pago: false, criadaEm: 3 },
  { id: 'v3', data: DIA, clienteId: 'c2', codigo: '12', peca: 'Saia', valor: 40, pago: true, criadaEm: 2 },
  { id: 'v4', data: '2026-12-01', clienteId: 'c1', codigo: '1', peca: 'Calça', valor: 20, pago: false, criadaEm: 0 },
];
const doDia = vendas.filter((v) => v.data === DIA);
const CFG = { abertura: 'Oi {nome}! Live {data}', fechamento: 'Total {total}, a pagar {apagar}' };

test('agrupa por cliente com total, falta e a compra mais recente primeiro', () => {
  const g = agruparPorCliente(doDia, clientePorId);
  assert.deepEqual(g.map((x) => x.cliente.id), ['c1', 'c2']);
  assert.equal(g[0].total, 80);
  assert.equal(g[0].falta, 30);
  assert.deepEqual(g[0].vendas.map((v) => v.id), ['v2', 'v1']);
  assert.equal(g[1].falta, 0);
});

test('mensagem da live: abertura, peças em ordem, totais e fechamento (mesmo texto de antes)', () => {
  const [g] = agruparPorCliente(doDia, clientePorId);
  const txt = mensagemDaLive(g, DIA, CFG);
  assert.ok(txt.startsWith('Oi Ana Souza! Live 14/12/2026\n\n'));
  assert.ok(txt.indexOf('Vestido') < txt.indexOf('Blusa'), 'as peças saem na ordem em que foram lançadas');
  assert.match(txt, /\*Valor total: R\$\s*80,00\*\n\*Valor a pagar: R\$\s*30,00\*/);
  assert.ok(txt.endsWith('Total R$ 80,00, a pagar R$ 30,00') || txt.endsWith('Total R$ 80,00, a pagar R$ 30,00'));
});

test('histórico da cliente agrupa por data e soma tudo', () => {
  const txt = mensagemHistorico(ana, comprasDaCliente(vendas, 'c1'));
  assert.ok(txt.indexOf('01/12/2026') < txt.indexOf('14/12/2026'));
  assert.match(txt, /Valor total: R\$\s*100,00/);
  assert.match(txt, /Valor a pagar: R\$\s*50,00/);
});

test('relatórios do dia e geral', () => {
  const g = agruparPorCliente(doDia, clientePorId);
  const r = calcResumo(vendas, [ana, bia], DIA);
  const dia = relatorioDoDia(g, DIA, r);
  assert.match(dia, /Live de 14\/12\/2026/);
  assert.match(dia, /\*Ana Souza\* — R\$\s*80,00 \(2 peças\)/);
  assert.match(dia, /A pagar: R\$\s*30,00/);
  assert.ok(!/Bia Lima[^\n]*\n[^\n]*\n\s*A pagar/.test(dia), 'quem pagou tudo não tem "A pagar"');
  const geral = relatorioGeral(vendas, [ana, bia]);
  assert.match(geral, /Lives: 2\nPeças: 4/);
});

test('fechamento da live: quem falta (maior primeiro), quem pagou e os totais', () => {
  const extra = { id: 'c3', nome: 'Carla', whatsapp: '47988887777' };
  const lista = [...doDia, { id: 'v5', data: DIA, clienteId: 'c3', codigo: '', peca: 'Bolsa', valor: 90, pago: false, criadaEm: 4 }];
  const f = fechamentoDaLive(agruparPorCliente(lista, { ...clientePorId, c3: extra }));
  assert.deepEqual(f.faltam.map((g) => g.cliente.nome), ['Carla', 'Ana Souza']);
  assert.deepEqual(f.pagaram.map((g) => g.cliente.nome), ['Bia Lima']);
  assert.equal(f.total, 210);
  assert.equal(f.falta, 120);
  assert.equal(f.recebido, 90);
});

test('fechamento ignora venda de cliente apagada sem quebrar', () => {
  const f = fechamentoDaLive(agruparPorCliente([{ id: 'x', data: DIA, clienteId: 'sumiu', valor: 10, pago: false, criadaEm: 1 }], {}));
  assert.equal(f.faltam.length, 0);
  assert.equal(f.total, 0);
});

test('WhatsApp: número com DDD ganha o 55; número ruim vira link sem contato', () => {
  assert.equal(numeroDoWhatsapp('(47) 99999-8888'), '5547999998888');
  assert.equal(numeroDoWhatsapp('+55 47 3333-4444'), '554733334444');
  assert.equal(numeroDoWhatsapp('123'), '');
  assert.equal(numeroDoWhatsapp(''), '');
  assert.equal(linkDoWhatsapp('47999998888', 'oi & tchau'), 'https://wa.me/5547999998888?text=oi%20%26%20tchau');
  assert.equal(linkDoWhatsapp('', 'oi'), 'https://wa.me/?text=oi');
});

test('brinde: desconta do total e do que falta, não conta como peça, aparece como desconto', async () => {
  const { calcResumo: resumo, itemLinha } = await import('../app/util.js');
  const comBrinde = [...doDia, { id: 'b1', data: DIA, clienteId: 'c1', peca: 'Lenço', valor: -10, pago: true, brinde: true, criadaEm: 9 }];
  const [g] = agruparPorCliente(comBrinde, clientePorId);
  assert.equal(g.total, 70);
  assert.equal(g.falta, 20, 'o brinde não conta como pagamento, mas desconta o que falta');
  const txt = mensagemDaLive(g, DIA, CFG);
  assert.match(txt, /Lenço — desconto de R\$\s*10,00/);
  assert.match(txt, /\*Valor a pagar: R\$\s*20,00\*/);
  const r = resumo(comBrinde, [ana, bia], DIA);
  assert.equal(r.pecas, 3);
  assert.equal(r.pendente, 20);
  assert.equal(itemLinha({ peca: 'X', valor: -5, brinde: true }), '• X — desconto de R$\u00a05,00');
  assert.match(relatorioDoDia([g], DIA, r), /\(2 peças\)/);
});

test('brinde já descontado num frete pago conta como pago: a cliente não fica com crédito falso', async () => {
  const { somaPaga, calcResumo } = await import('../app/util.js');
  const vendas = [
    { id: 'v1', data: '2026-12-10', clienteId: 'c1', valor: 100, pago: true },
    { id: 'b1', data: '2026-12-10', clienteId: 'c1', valor: -20, brinde: true, pago: true, usadoNoFrete: 'f1' },
  ];
  const total = vendas.reduce((t, v) => t + v.valor, 0);
  assert.equal(total - somaPaga(vendas), 0, 'pagou 80 por 100 com brinde de 20: não falta nada nem sobra crédito');
  assert.equal(calcResumo(vendas, [{ id: 'c1', nome: 'Ana' }], '2026-12-10').pendente, 0);
  const semUsar = [vendas[0], { ...vendas[1], usadoNoFrete: undefined }, { id: 'v2', data: '2026-12-10', clienteId: 'c1', valor: 50, pago: false }];
  assert.equal(calcResumo(semUsar, [{ id: 'c1', nome: 'Ana' }], '2026-12-10').pendente, 30, 'brinde ainda livre desconta do que falta');
});
