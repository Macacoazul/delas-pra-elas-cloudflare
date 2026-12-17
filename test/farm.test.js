/** Farm: estoque por estampa e tamanho, e o backup levando estampas e brindes. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { estoqueDoFarm } from '../app/farm.js';
import { lerBackup, operacoesDoBackup } from '../app/backup.js';

test('estoque: total, vendido e resta por tamanho; esgotadas vão para o fim', () => {
  const estampas = [
    { id: 'e1', nome: 'Caixa dágua', valor: 90, qtd: { PP: 5, P: 10, M: 10, G: 10 } },
    { id: 'e2', nome: 'Abacaxi', valor: 80, qtd: { M: 1 } },
  ];
  const vendas = [
    { estampaId: 'e1', tamanho: 'P' }, { estampaId: 'e1', tamanho: 'P' }, { estampaId: 'e1', tamanho: 'GG' },
    { estampaId: 'e2', tamanho: 'M' }, { peca: 'peça comum' },
  ];
  const [cx, ab] = estoqueDoFarm(estampas, vendas);
  assert.equal(cx.id, 'e1');
  assert.deepEqual(cx.linha.map((x) => [x.tam, x.total, x.vendido, x.resta]), [['PP', 5, 0, 5], ['P', 10, 2, 8], ['M', 10, 0, 10], ['G', 10, 0, 10], ['GG', 0, 1, -1]]);
  assert.equal(cx.total, 35);
  assert.equal(cx.vendido, 3);
  assert.equal(ab.resta, 0, 'esgotada vai para o fim mesmo vindo antes no alfabeto');
});

test('backup leva estampas, brindes e vendas do Farm; backups antigos sem estampas continuam valendo', () => {
  const b = lerBackup(JSON.stringify({
    clientes: [{ id: 'c1', nome: 'Ana' }],
    vendas: [
      { id: 'v1', data: '2026-12-01', clienteId: 'c1', peca: 'Caixa - M', valor: 90, estampaId: 'e1', tamanho: 'M' },
      { id: 'b1', data: '2026-12-01', clienteId: 'c1', peca: 'Lenço', valor: -10, brinde: true, pago: false },
      { id: 'x1', data: '2026-12-01', clienteId: 'c1', peca: 'Negativa sem brinde', valor: -10 },
    ],
    estampas: [{ id: 'e1', nome: 'Caixa', valor: 90, qtd: { M: 3, XG: 2, P: -1 } }, { id: 'e2', nome: '', valor: 9 }],
  }), '2026-12-17');
  assert.deepEqual(b.estampas.map((e) => [e.id, e.qtd]), [['e1', { M: 3 }]]);
  assert.equal(b.vendas.find((v) => v.id === 'v1').tamanho, 'M');
  const brinde = b.vendas.find((v) => v.id === 'b1');
  assert.equal(brinde.brinde, true);
  assert.equal(brinde.pago, true, 'brinde entra sempre como "pago"');
  assert.ok(!b.vendas.some((v) => v.id === 'x1'), 'valor negativo sem ser brinde é ignorado');
  assert.equal(b.ignorados, 2);
  const ops = operacoesDoBackup(b);
  assert.ok(ops.findIndex((o) => o.col === 'estampas') < ops.findIndex((o) => o.col === 'vendas'));
  const antigo = lerBackup(JSON.stringify({ clientes: [{ id: 'c1', nome: 'Ana' }], vendas: [] }), '2026-12-17');
  assert.deepEqual(antigo.estampas, []);
});
