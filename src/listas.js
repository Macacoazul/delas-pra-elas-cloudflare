/**
 * Lista da semana dos envios (Ajustes → Área das clientes → "Envios por lista da semana").
 *
 *   abertura     a partir de quando a cliente pode pedir o envio para esta lista (antes disso o botão fica desligado)
 *   fechamento   até quando os pedidos de envio entram nesta lista (depois disso, vão para a próxima)
 *   divulgacao   a partir de quando a cliente vê a cotação, escolhe a transportadora e paga o frete
 *   pagamento    prazo para pagar o frete e ir nesta coleta; quem paga depois continua podendo pagar, mas vai na próxima
 *   coleta       quando os pacotes saem
 *
 * Uma lista nasce sozinha pela agenda padrão (dia da semana + hora) e a dona pode mudar as datas de cada uma.
 * Horários em Brasília (UTC−3, sem horário de verão). Datas gravadas em milissegundos.
 */
import { ErroNegocio, lerConfig } from './dados.js';
import * as U from './util.js';

const FUSO_MS = 3 * 3600000;
const DIA_MS = 86400000;
const CAMPOS = ['abertura', 'fechamento', 'divulgacao', 'pagamento', 'coleta'];
const SEMANA = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
const dois = (n) => String(n).padStart(2, '0');

/** Próxima vez (depois de `depoisDe`) que cai no dia da semana e hora dados, no horário de Brasília. */
function proxima(depoisDe, { dia, hora }) {
  const [h, m] = hora.split(':').map(Number);
  const local = depoisDe - FUSO_MS;
  const meiaNoite = Math.floor(local / DIA_MS) * DIA_MS;
  const hoje = new Date(meiaNoite).getUTCDay();
  let t = meiaNoite + ((dia - hoje + 7) % 7) * DIA_MS + (h * 60 + m) * 60000;
  if (t <= local) t += 7 * DIA_MS;
  return t + FUSO_MS;
}

function datasDaAgenda(agenda, depoisDe) {
  const fechamento = proxima(depoisDe, agenda.fechamento);
  const divulgacao = proxima(fechamento, agenda.divulgacao);
  const abertura = Math.min(proxima(fechamento - 7 * DIA_MS, agenda.abertura), fechamento);
  return { abertura, fechamento, divulgacao, pagamento: proxima(divulgacao, agenda.pagamento), coleta: proxima(divulgacao, agenda.coleta) };
}

function ddmm(ms) {
  const d = new Date(ms - FUSO_MS);
  return `${dois(d.getUTCDate())}/${dois(d.getUTCMonth() + 1)}`;
}

/** "ter 22/12 às 21:00" */
function quando(ms) {
  const d = new Date(ms - FUSO_MS);
  return `${SEMANA[d.getUTCDay()]} ${ddmm(ms)} às ${dois(d.getUTCHours())}:${dois(d.getUTCMinutes())}`;
}

function publica(l) {
  return { id: l.id, nome: l.nome, status: l.status, abertura: l.abertura || 0, fechamento: l.fechamento, divulgacao: l.divulgacao, pagamento: l.pagamento, coleta: l.coleta };
}

/** A lista está recebendo pedidos de envio agora? */
function recebendo(l, agora) {
  return !!l && l.status === 'aberta' && (l.abertura || 0) <= agora && agora < l.fechamento;
}

async function ler(ctx, id) {
  if (typeof id !== 'string' || !/^[A-Za-z0-9_-]{1,40}$/.test(id)) return null;
  const s = await ctx.db.doc(`listas/${id}`).get();
  return s.exists ? publica({ id, ...s.data() }) : null;
}

/** As listas abertas cujo fechamento já passou viram "fechada". Devolve a aberta que ainda vale (ou null). */
async function fecharVencidas(ctx) {
  const agora = ctx.now();
  const q = await ctx.db.collection('listas').where('status', '==', 'aberta').get();
  let aberta = null;
  for (const d of q.docs) {
    const l = d.data();
    if (!(l.fechamento > agora)) await ctx.db.doc(`listas/${d.id}`).update({ status: 'fechada', fechadaEm: l.fechamento || agora });
    else if (!aberta || l.fechamento < aberta.fechamento) aberta = { id: d.id, ...l };
  }
  return aberta;
}

/**
 * A lista que está recebendo pedidos agora. Se não houver, cria a próxima pela agenda.
 * null = a loja não usa lista da semana. O id vem do horário de fechamento: duas chamadas juntas não criam duas listas.
 */
async function atual(ctx) {
  const cfg = await lerConfig(ctx);
  if (!cfg.central.listaSemanal) return null;
  const aberta = await fecharVencidas(ctx);
  if (aberta) return publica(aberta);
  const agora = ctx.now();
  let base = agora;
  for (let i = 0; i < 4; i += 1) {
    const datas = datasDaAgenda(cfg.central.agenda, base);
    const id = `s${datas.fechamento}`;
    const ref = ctx.db.doc(`listas/${id}`);
    const r = await ctx.db.runTransaction(async (tx) => {
      const s = await tx.get(ref);
      if (s.exists) {
        const l = s.data();
        return l.status === 'aberta' && l.fechamento > agora ? publica({ id, ...l }) : null;
      }
      const nova = { nome: `Semana de ${ddmm(datas.divulgacao)}`, ...datas, status: 'aberta', criadaEm: agora };
      tx.set(ref, nova);
      return publica({ id, ...nova });
    });
    if (r) return r;
    base = datas.fechamento; // essa semana já foi fechada à mão: vai para a seguinte
  }
  return null;
}

/** As listas para a tela da dona: a atual primeiro, depois as mais recentes. */
async function listar(ctx) {
  const corrente = await atual(ctx);
  const q = await ctx.db.collection('listas').get();
  const todas = q.docs.map((d) => publica({ id: d.id, ...d.data() })).sort((a, b) => b.fechamento - a.fechamento);
  return { atual: corrente ? corrente.id : '', listas: todas.slice(0, 12) };
}

/** "Fechar lista": para de receber pedidos agora (os próximos vão para a lista seguinte). */
async function fechar(ctx, id) {
  const agora = ctx.now();
  const ref = ctx.db.doc(`listas/${id}`);
  return ctx.db.runTransaction(async (tx) => {
    const s = await tx.get(ref);
    if (!s.exists) throw new ErroNegocio('nao_encontrada', 'Essa lista não existe.', 404);
    const l = s.data();
    if (l.status === 'fechada') return publica({ id, ...l });
    const novo = { status: 'fechada', fechadaEm: agora, fechamento: Math.min(l.fechamento, agora) };
    tx.update(ref, novo);
    return publica({ id, ...l, ...novo });
  });
}

function dataValida(v, nome, agora) {
  const n = Math.round(Number(v));
  if (!Number.isFinite(n) || n < agora - 400 * DIA_MS || n > agora + 400 * DIA_MS) throw new ErroNegocio('data_invalida', `Confira a data de ${nome}.`);
  return n;
}

/** "Salvar datas": nome e as quatro datas. Uma lista fechada com fechamento no futuro volta a receber pedidos. */
async function salvar(ctx, id, e) {
  const d = e && typeof e === 'object' ? e : {};
  const agora = ctx.now();
  const nome = U.texto(d.nome, 60);
  if (nome.length < 2) throw new ErroNegocio('sem_nome', 'Dê um nome para a lista.');
  const nomes = { abertura: 'abertura dos pedidos', fechamento: 'fechamento', divulgacao: 'divulgação das cotações', pagamento: 'pagamento do frete', coleta: 'coleta' };
  const datas = {};
  for (const k of CAMPOS) datas[k] = k === 'abertura' && (d[k] === undefined || d[k] === null || d[k] === '') ? 0 : dataValida(d[k], nomes[k], agora);
  if (datas.abertura && datas.abertura >= datas.fechamento) throw new ErroNegocio('ordem_invalida', 'A abertura dos pedidos precisa ser antes do fechamento.');
  if (datas.divulgacao < datas.fechamento) throw new ErroNegocio('ordem_invalida', 'A divulgação das cotações precisa ser depois do fechamento.');
  if (datas.pagamento < datas.divulgacao) throw new ErroNegocio('ordem_invalida', 'O prazo do pagamento do frete precisa ser depois da divulgação.');

  const ref = ctx.db.doc(`listas/${id}`);
  const s = await ref.get();
  if (!s.exists) throw new ErroNegocio('nao_encontrada', 'Essa lista não existe.', 404);
  const l = s.data();
  if (!datas.abertura) datas.abertura = Math.min(l.abertura || 0, datas.fechamento);
  let status = l.status;
  if (datas.fechamento <= agora) status = 'fechada';
  else if (l.status === 'fechada') {
    const outra = (await ctx.db.collection('listas').where('status', '==', 'aberta').get()).docs.find((x) => x.id !== id && x.data().fechamento > agora);
    if (outra) throw new ErroNegocio('outra_aberta', `Já tem outra lista recebendo pedidos (${U.texto(outra.data().nome, 60)}). Feche ela antes de reabrir esta.`, 409);
    status = 'aberta';
  }
  const novo = { nome, ...datas, status, ...(status === 'fechada' && l.status !== 'fechada' ? { fechadaEm: agora } : {}) };
  await ref.update(novo);
  return publica({ id, ...l, ...novo });
}

/** O que a cliente vê sobre a lista do frete dela. */
function paraCliente(l, agora) {
  if (!l) return null;
  return {
    nome: l.nome,
    abertura: l.abertura || 0,
    recebendo: recebendo(l, agora),
    fechamento: l.fechamento,
    divulgacao: l.divulgacao,
    pagamento: l.pagamento,
    coleta: l.coleta,
    liberada: agora >= l.divulgacao,
    atrasada: agora > l.pagamento,
  };
}

/** Antes da divulgação não dá para cotar nem pagar o frete de uma lista. */
async function exigirCotacaoLiberada(ctx, frete) {
  if (!frete || !frete.listaId) return;
  const l = await ler(ctx, frete.listaId);
  if (l && ctx.now() < l.divulgacao) {
    throw new ErroNegocio('cotacao_em_breve', `A cotação do seu frete sai ${quando(l.divulgacao)}. Volte nesse horário para escolher a transportadora e pagar.`, 409, { divulgacao: l.divulgacao });
  }
}

/** Frete pago depois do prazo da lista: vai para a lista que está aberta agora (sai na próxima coleta). */
async function moverSeAtrasado(ctx, freteId) {
  const ref = ctx.db.doc(`fretes/${freteId}`);
  const s = await ref.get();
  if (!s.exists || !s.data().listaId) return;
  const f = s.data();
  const l = await ler(ctx, f.listaId);
  if (!l || !(ctx.now() > l.pagamento)) return;
  const nova = await atual(ctx);
  if (nova && nova.id !== f.listaId) await ref.update({ listaId: nova.id, listaAnterior: f.listaId });
}

export { atual, ler, recebendo, listar, fechar, salvar, paraCliente, exigirCotacaoLiberada, moverSeAtrasado, quando, proxima, datasDaAgenda, CAMPOS };
