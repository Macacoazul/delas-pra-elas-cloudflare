/** Farm: estoque de cada estampa por tamanho, contando as vendas lançadas. Função pura (testável). */
import { norm } from './util.js';

export const TAMANHOS = ['PP', 'P', 'M', 'G', 'GG'];

/** Quanto tem, quanto saiu e quanto resta de cada estampa e tamanho. As com sobra vêm primeiro, por nome. */
export function estoqueDoFarm(estampas, vendas) {
  const vendidos = {};
  for (const v of vendas) {
    if (!v.estampaId || !v.tamanho) continue;
    vendidos[v.estampaId] = vendidos[v.estampaId] || {};
    vendidos[v.estampaId][v.tamanho] = (vendidos[v.estampaId][v.tamanho] || 0) + 1;
  }
  return estampas
    .map((e) => {
      const ja = vendidos[e.id] || {};
      const linha = TAMANHOS.map((tam) => {
        const total = Number((e.qtd || {})[tam]) || 0;
        const vendido = ja[tam] || 0;
        return { tam, total, vendido, resta: total - vendido };
      }).filter((x) => x.total > 0 || x.vendido > 0);
      const soma = (k) => linha.reduce((s, x) => s + x[k], 0);
      return { ...e, linha, total: soma('total'), vendido: soma('vendido'), resta: soma('resta') };
    })
    .sort((a, b) => Number(b.resta > 0) - Number(a.resta > 0) || norm(a.nome).localeCompare(norm(b.nome)));
}
