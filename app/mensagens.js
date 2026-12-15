/**
 * Textos que saem do app (WhatsApp e relatórios) e os agrupamentos do dia.
 * Tudo aqui é função pura: recebe dados, devolve texto. Fica fácil de testar e não mexe na tela.
 */
import { brl, dataCurta, itemLinha, preencher, calcResumo, CONFIG_PADRAO } from './util.js';

const soma = (vendas) => vendas.reduce((s, v) => s + v.valor, 0);
const somaPaga = (vendas) => soma(vendas.filter((v) => v.pago));
const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;

/** As vendas do dia agrupadas por cliente, da compra mais recente para a mais antiga. */
export function agruparPorCliente(vendasDoDia, clientePorId) {
  const mapa = new Map();
  vendasDoDia.forEach((v) => {
    if (!mapa.has(v.clienteId)) mapa.set(v.clienteId, []);
    mapa.get(v.clienteId).push(v);
  });
  return [...mapa.entries()]
    .map(([id, vs]) => {
      const total = soma(vs);
      return {
        cliente: clientePorId[id],
        vendas: [...vs].sort((a, b) => b.criadaEm - a.criadaEm),
        total,
        falta: total - somaPaga(vs),
        ultima: Math.max(...vs.map((v) => v.criadaEm)),
      };
    })
    .sort((a, b) => b.ultima - a.ultima);
}

/** Mensagem da cliente com as peças desta live (usa a abertura e o fechamento configurados). */
export function mensagemDaLive(grupo, dia, config) {
  const cfg = config || CONFIG_PADRAO;
  const ordem = [...grupo.vendas].reverse();
  const falta = grupo.total - somaPaga(ordem);
  const vals = { nome: grupo.cliente.nome, data: dataCurta(dia), total: brl(grupo.total), apagar: brl(falta) };
  const corpo =
    ordem.map((v) => itemLinha(v, false)).join('\n') +
    `\n\n*Valor total: ${brl(grupo.total)}*` +
    `\n*Valor a pagar: ${brl(falta)}*`;
  return [preencher(cfg.abertura, vals).trim(), corpo, preencher(cfg.fechamento, vals).trim()].filter(Boolean).join('\n\n');
}

/** Todas as compras da cliente, em ordem de data. */
export function comprasDaCliente(vendas, clienteId) {
  return vendas
    .filter((v) => v.clienteId === clienteId)
    .sort((a, b) => a.data.localeCompare(b.data) || a.criadaEm - b.criadaEm);
}

/** Histórico da cliente, live por live. */
export function mensagemHistorico(cliente, compras) {
  const porData = [];
  compras.forEach((v) => {
    const bloco = porData.find((b) => b.data === v.data);
    if (bloco) bloco.itens.push(v);
    else porData.push({ data: v.data, itens: [v] });
  });
  let txt = `*Delas pra Elas*\n*${cliente.nome}* — histórico\n\n`;
  txt += porData.map((b) => `${dataCurta(b.data)}\n${b.itens.map((v) => itemLinha(v, false)).join('\n')}`).join('\n\n');
  txt += `\n\n*Valor total: ${brl(soma(compras))}*`;
  txt += `\n*Valor a pagar: ${brl(soma(compras) - somaPaga(compras))}*`;
  return txt;
}

/** Relatório da live inteira (para a dona). */
export function relatorioDoDia(grupos, dia, resumo) {
  const blocos = [...grupos].reverse().map((g) => {
    const itens = [...g.vendas].reverse().map((v) => `   ${itemLinha(v, true)}`).join('\n');
    let bloco = `*${g.cliente.nome}* — ${brl(g.total)} (${plural(g.vendas.length, 'peça', 'peças')})\n${itens}`;
    if (g.falta > 0) bloco += `\n   A pagar: ${brl(g.falta)}`;
    return bloco;
  });
  let txt = `*Delas pra Elas*\nLive de ${dataCurta(dia)}\n\n${blocos.join('\n\n')}`;
  txt += `\n\n──────────\n*Valor total: ${brl(resumo.total)}*`;
  txt += `\n*Valor a pagar: ${brl(resumo.pendente)}*`;
  txt += `\nPeças: ${resumo.pecas}`;
  txt += `\nClientes: ${resumo.clientes}`;
  if (resumo.novas > 0) txt += ` (${plural(resumo.novas, 'nova', 'novas')})`;
  return txt;
}

/** Resumo de todas as lives. */
export function relatorioGeral(vendas, clientes) {
  const dias = [...new Set(vendas.map((v) => v.data))].sort();
  const linhas = dias.map((d) => {
    const r = calcResumo(vendas, clientes, d);
    let l = `${dataCurta(d)} — ${brl(r.total)} · ${plural(r.pecas, 'peça', 'peças')} · ${plural(r.clientes, 'cliente', 'clientes')}`;
    if (r.novas > 0) l += ` (${plural(r.novas, 'nova', 'novas')})`;
    return l;
  });
  let txt = `*Delas pra Elas* — histórico completo\n\n${linhas.join('\n')}`;
  txt += `\n\n──────────\n*Valor total: ${brl(soma(vendas))}*`;
  txt += `\n*Valor a pagar: ${brl(soma(vendas) - somaPaga(vendas))}*`;
  txt += `\nLives: ${dias.length}\nPeças: ${vendas.length}`;
  return txt;
}

/** Fechamento da live: quem falta pagar (maior valor primeiro) e quem já pagou tudo. */
export function fechamentoDaLive(grupos) {
  const comCliente = grupos.filter((g) => g.cliente);
  const faltam = comCliente.filter((g) => g.falta > 0).sort((a, b) => b.falta - a.falta);
  const pagaram = comCliente.filter((g) => g.falta <= 0).sort((a, b) => a.cliente.nome.localeCompare(b.cliente.nome));
  const total = soma(comCliente.flatMap((g) => g.vendas));
  const falta = faltam.reduce((s, g) => s + g.falta, 0);
  return { faltam, pagaram, total, recebido: total - falta, falta };
}

/** Só dígitos, com o 55 do Brasil quando a pessoa digitou DDD + número. Vazio se não der um número válido. */
export function numeroDoWhatsapp(whatsapp) {
  let d = String(whatsapp || '').replace(/\D/g, '');
  if (d.length === 10 || d.length === 11) d = `55${d}`;
  return d.length >= 12 && d.length <= 15 ? d : '';
}

/** Link do WhatsApp com a mensagem pronta (sem número abre para escolher o contato). */
export function linkDoWhatsapp(whatsapp, texto) {
  const numero = numeroDoWhatsapp(whatsapp);
  return `https://wa.me/${numero}?text=${encodeURIComponent(texto)}`;
}
