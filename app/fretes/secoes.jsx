/*
 * As seções da loja (só a dona): Painel, Pagamentos, Postagens e Relatórios.
 * A lista de Fretes (links) continua em fretes.jsx. Aqui tudo é calculado no navegador, com os dados que a tela já tem:
 * os fretes (do servidor) e as clientes, vendas e estampas do app da live (lidos uma vez ao abrir).
 */
import React, { useState, useMemo } from 'react';
import { t, S, display, brl, brlCentavos, norm, dataHora, diaMes, waLink } from './base.js';
import { ChipStatus, BotaoAcao } from './componentes.jsx';
import { csvVendas } from '../util.js';

const ABERTOS = ['criado', 'aguardando_pagamento'];
const centavos = (v) => Math.round((Number(v) || 0) * 100);
const primeiroNome = (s) => String(s || '').trim().split(/\s+/)[0] || '';
const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;
const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];

/* estilos só destas seções (o resto vem de base.js) */
const E = {
  pagina: { padding: '6px 20px 0' },
  subtitulo: { fontSize: 15, color: t.inkSoft, margin: '0 0 6px', lineHeight: 1.5 },
  grade: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 12, marginTop: 14 },
  numero: { display: 'block', textAlign: 'left', background: t.surface, border: `1px solid ${t.line}`, borderRadius: 16, padding: '14px 16px', fontFamily: 'inherit', color: t.ink, cursor: 'pointer', width: '100%' },
  numeroValor: { fontFamily: display, fontWeight: 600, fontSize: 30, lineHeight: 1.1, display: 'block', marginTop: 6 },
  numeroRotulo: { fontSize: 13.5, color: t.inkSoft },
  numeroDetalhe: { fontSize: 12.5, color: t.inkFaint, marginTop: 2, display: 'block' },
  secao: { fontFamily: display, fontWeight: 600, fontSize: 24, color: t.ink, margin: '28px 0 8px' },
  linha: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, padding: '11px 0', borderBottom: `1px solid ${t.line}`, fontSize: 15 },
  tabela: { width: '100%', borderCollapse: 'collapse', fontSize: 14.5, marginTop: 6 },
  th: { textAlign: 'left', fontWeight: 500, color: t.inkSoft, fontSize: 13, padding: '8px 8px 8px 0', borderBottom: `1px solid ${t.line}` },
  td: { padding: '10px 8px 10px 0', borderBottom: `1px solid ${t.line}`, color: t.ink },
  caixaLive: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 14, flexWrap: 'wrap', background: t.surface, border: `1px solid ${t.line}`, borderRadius: 16, padding: '14px 16px', marginTop: 14 },
  bolinha: (ligada) => ({ display: 'inline-block', width: 10, height: 10, borderRadius: 5, background: ligada ? t.red : t.inkFaint, marginRight: 8, boxShadow: ligada ? `0 0 0 4px ${t.redSoft}` : 'none' }),
  botaoPequeno: { background: t.surface, border: `1px solid ${t.line}`, borderRadius: 10, padding: '9px 13px', fontSize: 14, color: t.ink, fontFamily: 'inherit', cursor: 'pointer', textDecoration: 'none', display: 'inline-block' },
  botaoForte: { background: t.rose, border: 'none', borderRadius: 10, padding: '10px 14px', fontSize: 14, color: '#fff', fontFamily: 'inherit', cursor: 'pointer', fontWeight: 500 },
  acoes: { display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 10 },
};

/* ── contas por cliente (Pagamentos e Painel usam) ─────────────────────────────────────────────────────────────── */

/** Para cada cliente com compras: o que falta pagar (já com brinde livre), peças em aberto, link de frete aberto e pagas. */
export function situacaoDasClientes(dados, fretes) {
  const clientes = new Map((dados.clientes || []).map((c) => [c.id, c]));
  const porId = new Map();
  const de = (id) => {
    if (!porId.has(id)) porId.set(id, { id, cliente: clientes.get(id) || { id, nome: '(cliente apagada)' }, abertas: [], brindes: [], pagasCentavos: 0, ultima: '', linkAberto: null, fretesPagos: 0 });
    return porId.get(id);
  };
  for (const v of dados.vendas || []) {
    if (!v.clienteId || !v.data) continue;
    const c = de(v.clienteId);
    if (v.data > c.ultima) c.ultima = v.data;
    if (v.brinde) {
      if (!v.usadoNoFrete) c.brindes.push(v);
    } else if (v.pago) c.pagasCentavos += centavos(v.valor);
    else if (Number(v.valor) > 0) c.abertas.push(v);
  }
  for (const f of fretes || []) {
    if (!f.clienteId || !porId.has(f.clienteId)) continue;
    const c = porId.get(f.clienteId);
    if (ABERTOS.includes(f.status) && (!c.linkAberto || f.criadoEm > c.linkAberto.criadoEm)) c.linkAberto = f;
    if (['pago', 'etiqueta', 'postado', 'entregue'].includes(f.status)) c.fretesPagos += 1;
  }
  return [...porId.values()].map((c) => {
    const aberto = c.abertas.reduce((t2, v) => t2 + centavos(v.valor), 0);
    const brinde = Math.min(aberto, c.brindes.reduce((t2, v) => t2 - centavos(v.valor), 0));
    return { ...c, abertoCentavos: aberto, brindeCentavos: brinde, faltaCentavos: aberto - brinde };
  });
}

function mensagemDeCobranca(c, site) {
  const linhas = c.abertas
    .slice()
    .sort((a, b) => a.data.localeCompare(b.data))
    .map((v) => `• ${v.peca} — ${brl(Number(v.valor))}`);
  if (c.brindeCentavos) linhas.push(`• Brinde — desconto de ${brlCentavos(c.brindeCentavos)}`);
  const central = site ? `${site.replace(/\/+$/, '')}/minha-central` : '';
  return [
    `Oi, ${primeiroNome(c.cliente.nome)}! Suas peças da Delas para Elas:`,
    ...linhas,
    `Total das peças: ${brlCentavos(c.faltaCentavos)}`,
    central ? `Para pagar e escolher o frete, entre na sua central com o seu e-mail: ${central}` : 'Me avise para eu mandar o link de pagamento com o frete.',
  ].join('\n');
}

/* ── Painel ──────────────────────────────────────────────────────────────────────────────────────────────────── */

function CaixaDaLive({ live, onLive }) {
  const [ocupado, setOcupado] = useState(false);
  const mudar = async (aoVivo) => {
    setOcupado(true);
    try {
      await onLive(aoVivo);
    } finally {
      setOcupado(false);
    }
  };
  const ligada = !!(live && live.aoVivo);
  return (
    <div style={E.caixaLive}>
      <div>
        <div style={{ fontWeight: 500, fontSize: 16 }}>
          <span style={E.bolinha(ligada)} />
          {ligada ? 'As clientes estão vendo: “estamos ao vivo”' : 'Sem aviso de live agora'}
        </div>
        <div style={{ ...E.numeroDetalhe, fontSize: 13 }}>
          {ligada ? `Ligado às ${new Date(live.desde).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}. Some sozinho depois de 6 horas.` : 'Ligue quando começar: aparece na área das clientes, até na tela de entrada.'}
        </div>
      </div>
      <BotaoAcao estilo={ligada ? E.botaoPequeno : E.botaoForte} ocupado={ocupado} rotulo={ligada ? 'A live acabou' : 'Avisar que estou ao vivo'} rotuloOcupado="Salvando…" onClick={() => mudar(!ligada)} />
    </div>
  );
}

function Numero({ rotulo, valor, detalhe, onClick }) {
  return (
    <button style={E.numero} onClick={onClick}>
      <span style={E.numeroRotulo}>{rotulo}</span>
      <span style={E.numeroValor}>{valor}</span>
      {detalhe && <span style={E.numeroDetalhe}>{detalhe}</span>}
    </button>
  );
}

export function PainelLoja({ fretes, dados, carregouDados, live, onLive, irPara, abrirFrete, agora }) {
  const situacoes = useMemo(() => situacaoDasClientes(dados, fretes), [dados, fretes]);
  const devendo = situacoes.filter((c) => c.faltaCentavos > 0);
  const falta = devendo.reduce((x, c) => x + c.faltaCentavos, 0);
  const aguardando = fretes.filter((f) => ABERTOS.includes(f.status));
  const paraEtiqueta = fretes.filter((f) => f.status === 'pago');
  const paraPostar = fretes.filter((f) => f.status === 'etiqueta');
  const caminho = fretes.filter((f) => f.status === 'postado');
  const mes = new Date(agora - 3 * 3600e3).toISOString().slice(0, 7);
  const doMes = (dados.vendas || []).filter((v) => v.data && v.data.startsWith(mes) && !v.brinde && Number(v.valor) > 0);
  const vendidoMes = doMes.reduce((x, v) => x + centavos(v.valor), 0);

  return (
    <div style={E.pagina}>
      <CaixaDaLive live={live} onLive={onLive} />
      <div style={E.grade}>
        <Numero rotulo="Falta pagar" valor={carregouDados ? brlCentavos(falta) : '…'} detalhe={carregouDados ? plural(devendo.length, 'cliente', 'clientes') : ''} onClick={() => irPara('pagamentos')} />
        <Numero rotulo="Links esperando pagamento" valor={aguardando.length} detalhe="clientes com link aberto" onClick={() => irPara('fretes', 'aguardando')} />
        <Numero rotulo="Falta enviar" valor={paraEtiqueta.length + paraPostar.length} detalhe={`${paraEtiqueta.length} sem etiqueta, ${paraPostar.length} para postar`} onClick={() => irPara('postagens')} />
        <Numero rotulo="A caminho" valor={caminho.length} detalhe="postados, ainda não entregues" onClick={() => irPara('postagens')} />
        <Numero rotulo={`Vendido em ${MESES[Number(mes.slice(5)) - 1]}`} valor={carregouDados ? brlCentavos(vendidoMes) : '…'} detalhe={carregouDados ? plural(doMes.length, 'peça', 'peças') : ''} onClick={() => irPara('relatorios')} />
      </div>

      <h2 style={E.secao}>O que fazer agora</h2>
      {paraEtiqueta.length + paraPostar.length === 0 && !aguardando.length ? (
        <p style={E.subtitulo}>Nada pendente nos fretes. Quando uma cliente pagar, ela aparece aqui para você gerar a etiqueta.</p>
      ) : (
        <div>
          {[...paraEtiqueta.map((f) => [f, 'Pagou: gerar a etiqueta', 'green']), ...paraPostar.map((f) => [f, 'Etiqueta pronta: levar para postar', 'green']), ...aguardando.slice(0, 6).map((f) => [f, f.pagamento ? 'Esperando o pagamento' : 'Esperando escolher o frete', 'amber'])].map(([f, txt, cor]) => (
            <button key={f.id} style={{ ...S.card, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }} onClick={() => abrirFrete(f.id)}>
              <span style={{ minWidth: 0 }}>
                <span style={S.cliNome}>{f.clienteNome}</span>
                <span style={{ ...S.cliSub, display: 'block' }}>{dataHora(f.atualizadoEm || f.criadoEm)}</span>
              </span>
              <ChipStatus cor={cor}>{txt}</ChipStatus>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/* ── Pagamentos ──────────────────────────────────────────────────────────────────────────────────────────────── */

const FILTROS_PAGAMENTO = [
  ['falta', 'Falta pagar', (c) => c.faltaCentavos > 0],
  ['link', 'Link aberto', (c) => !!c.linkAberto],
  ['emdia', 'Em dia', (c) => c.faltaCentavos <= 0],
  ['todas', 'Todas', () => true],
];

function LinhaDaCliente({ c, site, onCriarLink, onMarcarPagas, onFlash }) {
  const [aberta, setAberta] = useState(false);
  const [confirmando, setConfirmando] = useState(false);
  const [ocupado, setOcupado] = useState(false);
  const status = c.linkAberto
    ? { txt: c.linkAberto.pagamento ? 'Link enviado: esperando pagar' : 'Link enviado: falta escolher o frete', cor: 'amber' }
    : c.faltaCentavos > 0
      ? { txt: 'Sem link de pagamento', cor: 'rose' }
      : { txt: 'Em dia', cor: 'green' };
  const whats = c.cliente.whatsapp ? waLink(c.cliente.whatsapp, mensagemDeCobranca(c, site)) : '';
  const marcar = async () => {
    setOcupado(true);
    try {
      await onMarcarPagas(c);
      onFlash(`${primeiroNome(c.cliente.nome)}: peças marcadas como pagas`);
      setConfirmando(false);
    } catch (e) {
      onFlash(e.message);
    }
    setOcupado(false);
  };
  return (
    <div style={{ ...S.card, cursor: 'default' }}>
      <button style={{ ...S.cardTop, width: '100%', background: 'none', border: 'none', padding: 0, fontFamily: 'inherit', color: t.ink, cursor: 'pointer', textAlign: 'left' }} onClick={() => setAberta(!aberta)} aria-expanded={aberta}>
        <div style={{ minWidth: 0 }}>
          <div style={S.cliNome}>{c.cliente.nome}</div>
          <div style={S.cliSub}>
            {c.abertas.length ? `${plural(c.abertas.length, 'peça em aberto', 'peças em aberto')}, última live ${diaMes(c.ultima)}` : `última compra ${diaMes(c.ultima)}`}
            {c.brindeCentavos ? `, brinde de ${brlCentavos(c.brindeCentavos)}` : ''}
          </div>
        </div>
        <div style={{ ...S.preco, color: c.faltaCentavos > 0 ? t.ink : t.green }}>{c.faltaCentavos > 0 ? brlCentavos(c.faltaCentavos) : 'R$ 0,00'}</div>
      </button>
      <ChipStatus cor={status.cor}>{status.txt}</ChipStatus>
      {aberta && (
        <div style={{ marginTop: 10 }}>
          {c.abertas.map((v) => (
            <div key={v.id} style={{ ...E.linha, fontSize: 14 }}>
              <span>
                {v.peca} <span style={{ color: t.inkFaint }}>· live {diaMes(v.data)}</span>
              </span>
              <span>{brl(Number(v.valor))}</span>
            </div>
          ))}
          <div style={E.acoes}>
            {whats && c.faltaCentavos > 0 && (
              <a style={E.botaoPequeno} href={whats} target="_blank" rel="noopener noreferrer">
                Cobrar no WhatsApp
              </a>
            )}
            {!c.linkAberto && c.faltaCentavos > 0 && (
              <button style={E.botaoPequeno} onClick={() => onCriarLink(c.cliente)}>
                Criar link de frete
              </button>
            )}
            {c.abertas.length > 0 &&
              (confirmando ? (
                <BotaoAcao estilo={E.botaoForte} ocupado={ocupado} rotulo={`Confirmar: ${plural(c.abertas.length, 'peça paga', 'peças pagas')}`} rotuloOcupado="Salvando…" onClick={marcar} />
              ) : (
                <button style={E.botaoPequeno} onClick={() => setConfirmando(true)}>
                  Ela pagou por fora (Pix direto)
                </button>
              ))}
          </div>
        </div>
      )}
    </div>
  );
}

export function Pagamentos({ dados, fretes, carregouDados, config, onCriarLink, onMarcarPagas, onFlash }) {
  const [filtro, setFiltro] = useState('falta');
  const [busca, setBusca] = useState('');
  const todas = useMemo(() => situacaoDasClientes(dados, fretes).sort((a, b) => b.faltaCentavos - a.faltaCentavos || b.ultima.localeCompare(a.ultima)), [dados, fretes]);
  const contagem = Object.fromEntries(FILTROS_PAGAMENTO.map(([id, , fn]) => [id, todas.filter(fn).length]));
  const q = norm(busca);
  const fn = FILTROS_PAGAMENTO.find((x) => x[0] === filtro)[2];
  const visiveis = todas.filter(fn).filter((c) => !q || norm(c.cliente.nome).includes(q));
  const totalFalta = todas.reduce((x, c) => x + Math.max(0, c.faltaCentavos), 0);
  return (
    <div>
      <p style={{ ...E.subtitulo, padding: '0 20px' }}>
        {carregouDados ? `${brlCentavos(totalFalta)} em peças esperando pagamento, de ${plural(contagem.falta, 'cliente', 'clientes')}.` : 'Carregando as vendas…'}
      </p>
      <div style={S.chips} role="tablist" aria-label="Situação">
        {FILTROS_PAGAMENTO.map(([id, nome]) => (
          <button key={id} style={{ ...S.chip, ...(filtro === id ? S.chipOn : {}) }} onClick={() => setFiltro(id)} aria-pressed={filtro === id}>
            {nome} {contagem[id] ? `· ${contagem[id]}` : ''}
          </button>
        ))}
      </div>
      <div style={S.list}>
        {todas.length > 6 && <input style={{ ...S.input, marginBottom: 12 }} value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar cliente" aria-label="Buscar cliente nos pagamentos" />}
        {carregouDados && !visiveis.length && (
          <div style={S.empty}>
            <p style={S.emptyTitle}>{filtro === 'falta' ? 'Ninguém devendo' : 'Ninguém aqui'}</p>
            <p style={S.emptyTxt}>{filtro === 'falta' ? 'Todas as peças lançadas nas lives já estão pagas.' : 'Nenhuma cliente nesta situação agora.'}</p>
          </div>
        )}
        {visiveis.map((c) => (
          <LinhaDaCliente key={c.id} c={c} site={config.siteUrl || location.origin} onCriarLink={onCriarLink} onMarcarPagas={onMarcarPagas} onFlash={onFlash} />
        ))}
      </div>
    </div>
  );
}

/* ── Postagens ───────────────────────────────────────────────────────────────────────────────────────────────── */

const GRUPOS_POSTAGEM = [
  ['pago', 'Falta gerar a etiqueta', 'Pagaram o frete: gere a etiqueta e separe o pacote.'],
  ['etiqueta', 'Falta postar', 'Etiqueta pronta: é só levar à agência ou esperar a coleta.'],
  ['postado', 'A caminho', 'Já postados; o rastreio atualiza sozinho.'],
  ['entregue', 'Entregues', 'Os últimos 30 dias.'],
];

export function Postagens({ fretes, agora, cartao, abrirFrete }) {
  const Cartao = cartao; // o cartão do frete é o mesmo da lista de Fretes (vem de fretes.jsx)
  const limite = agora - 30 * 86400e3;
  return (
    <div style={S.list}>
      {GRUPOS_POSTAGEM.map(([status, titulo, ajuda]) => {
        const lista = fretes.filter((f) => f.status === status && (status !== 'entregue' || (f.atualizadoEm || f.criadoEm) > limite));
        return (
          <section key={status} aria-label={titulo}>
            <h2 style={{ ...E.secao, marginTop: status === 'pago' ? 6 : 26 }}>
              {titulo} <span style={{ fontFamily: 'inherit', fontSize: 15, color: t.inkFaint, fontWeight: 400 }}>{lista.length}</span>
            </h2>
            <p style={{ ...E.subtitulo, fontSize: 13.5 }}>{ajuda}</p>
            {lista.length ? lista.map((f) => <Cartao key={f.id} f={f} agora={agora} onAbrir={abrirFrete} />) : <p style={{ ...E.subtitulo, color: t.inkFaint }}>Nenhum.</p>}
          </section>
        );
      })}
    </div>
  );
}

/* ── Relatórios ──────────────────────────────────────────────────────────────────────────────────────────────── */

function baixarCsv(texto, nome) {
  const url = URL.createObjectURL(new Blob(['\ufeff' + texto], { type: 'text/csv;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = nome;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function Relatorios({ dados, fretes, carregouDados, agora }) {
  const [mes, setMes] = useState(() => new Date(agora - 3 * 3600e3).toISOString().slice(0, 7));
  const andar = (n) => {
    const [a, m] = mes.split('-').map(Number);
    const d = new Date(Date.UTC(a, m - 1 + n, 1));
    setMes(d.toISOString().slice(0, 7));
  };
  const r = useMemo(() => {
    const vendas = (dados.vendas || []).filter((v) => v.data && v.data.startsWith(mes));
    const pecas = vendas.filter((v) => !v.brinde && Number(v.valor) > 0);
    const vendido = pecas.reduce((x, v) => x + centavos(v.valor), 0);
    const recebido = pecas.filter((v) => v.pago).reduce((x, v) => x + centavos(v.valor), 0);
    const brindes = vendas.filter((v) => v.brinde).reduce((x, v) => x - centavos(v.valor), 0);
    const compradoras = new Set(pecas.map((v) => v.clienteId));
    const clientes = new Map((dados.clientes || []).map((c) => [c.id, c]));
    const novas = (dados.clientes || []).filter((c) => c.criadaEm && c.criadaEm.startsWith(mes) && !c.preExistente).length;
    const porLive = new Map();
    for (const v of pecas) {
      const l = porLive.get(v.data) || { data: v.data, pecas: 0, total: 0, aberto: 0, clientes: new Set() };
      l.pecas += 1;
      l.total += centavos(v.valor);
      if (!v.pago) l.aberto += centavos(v.valor);
      l.clientes.add(v.clienteId);
      porLive.set(v.data, l);
    }
    const porCliente = new Map();
    for (const v of pecas) porCliente.set(v.clienteId, (porCliente.get(v.clienteId) || 0) + centavos(v.valor));
    const top = [...porCliente.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5).map(([id, total]) => ({ nome: (clientes.get(id) || {}).nome || '(apagada)', total }));
    const estampas = new Map((dados.estampas || []).map((e) => [e.id, e]));
    const farm = new Map();
    for (const v of pecas.filter((x) => x.estampaId)) {
      const e = farm.get(v.estampaId) || { nome: (estampas.get(v.estampaId) || {}).nome || 'Estampa apagada', n: 0, total: 0 };
      e.n += 1;
      e.total += centavos(v.valor);
      farm.set(v.estampaId, e);
    }
    const doMes = (f) => new Date((f.pagamento && f.pagamento.pagoEm) || f.atualizadoEm || f.criadoEm || 0).toISOString().startsWith(mes);
    const pagos = fretes.filter((f) => ['pago', 'etiqueta', 'postado', 'entregue'].includes(f.status) && doMes(f));
    const freteCobrado = pagos.reduce((x, f) => x + ((f.servico && f.servico.precoCentavos) || 0), 0);
    const online = pagos.reduce((x, f) => x + ((f.pagamento && f.pagamento.valorCentavos) || 0), 0);
    return {
      vendas, vendido, recebido, brindes, compradoras: compradoras.size, novas, pecas: pecas.length,
      ticket: compradoras.size ? Math.round(vendido / compradoras.size) : 0,
      lives: [...porLive.values()].sort((a, b) => b.data.localeCompare(a.data)),
      top, farm: [...farm.values()].sort((a, b) => b.n - a.n), pagos: pagos.length, freteCobrado, online,
    };
  }, [dados, fretes, mes]);
  const [ano, m] = mes.split('-');
  const nomeMes = `${MESES[Number(m) - 1]} de ${ano}`;
  const atual = mes >= new Date(agora - 3 * 3600e3).toISOString().slice(0, 7);

  return (
    <div style={E.pagina}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 4 }}>
        <button style={{ ...S.linkBtn, fontSize: 22 }} onClick={() => andar(-1)} aria-label="Mês anterior">‹</button>
        <span style={{ fontFamily: display, fontWeight: 600, fontSize: 24, textTransform: 'capitalize' }}>{nomeMes}</span>
        <button style={{ ...S.linkBtn, fontSize: 22, opacity: atual ? 0.25 : 1 }} disabled={atual} onClick={() => andar(1)} aria-label="Próximo mês">›</button>
      </div>
      {!carregouDados ? (
        <p style={E.subtitulo}>Carregando as vendas…</p>
      ) : (
        <>
          <div style={E.grade}>
            <Numero rotulo="Vendido" valor={brlCentavos(r.vendido)} detalhe={`${plural(r.pecas, 'peça', 'peças')} em ${plural(r.lives.length, 'live', 'lives')}`} />
            <Numero rotulo="Já pago" valor={brlCentavos(r.recebido)} detalhe={`falta ${brlCentavos(r.vendido - r.recebido)}`} />
            <Numero rotulo="Clientes que compraram" valor={r.compradoras} detalhe={`${plural(r.novas, 'nova', 'novas')}, gasto médio ${brlCentavos(r.ticket)}`} />
            <Numero rotulo="Pagos pelo site" valor={brlCentavos(r.online)} detalhe={`${plural(r.pagos, 'pacote', 'pacotes')}, ${brlCentavos(r.freteCobrado)} de frete`} />
            <Numero rotulo="Brindes dados" valor={brlCentavos(r.brindes)} detalhe="em desconto" />
          </div>

          <h2 style={E.secao}>Lives do mês</h2>
          {r.lives.length ? (
            <table style={E.tabela}>
              <thead>
                <tr>
                  <th style={E.th}>Live</th>
                  <th style={E.th}>Peças</th>
                  <th style={E.th}>Clientes</th>
                  <th style={E.th}>Total</th>
                  <th style={E.th}>Falta pagar</th>
                </tr>
              </thead>
              <tbody>
                {r.lives.map((l) => (
                  <tr key={l.data}>
                    <td style={E.td}>{diaMes(l.data)}</td>
                    <td style={E.td}>{l.pecas}</td>
                    <td style={E.td}>{l.clientes.size}</td>
                    <td style={E.td}>{brlCentavos(l.total)}</td>
                    <td style={{ ...E.td, color: l.aberto ? t.amber : t.green }}>{brlCentavos(l.aberto)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p style={E.subtitulo}>Nenhuma venda neste mês.</p>
          )}

          {r.top.length > 0 && (
            <>
              <h2 style={E.secao}>Quem mais comprou</h2>
              {r.top.map((c, i) => (
                <div key={i} style={E.linha}>
                  <span>{c.nome}</span>
                  <span>{brlCentavos(c.total)}</span>
                </div>
              ))}
            </>
          )}

          {r.farm.length > 0 && (
            <>
              <h2 style={E.secao}>Farm: estampas vendidas</h2>
              {r.farm.map((e, i) => (
                <div key={i} style={E.linha}>
                  <span>{e.nome}</span>
                  <span>
                    {plural(e.n, 'peça', 'peças')} · {brlCentavos(e.total)}
                  </span>
                </div>
              ))}
            </>
          )}

          {r.vendas.length > 0 && (
            <button style={{ ...S.ctaGhost, marginTop: 22 }} onClick={() => baixarCsv(csvVendas(r.vendas, dados.clientes || []), `vendas-${mes}.csv`)}>
              Baixar a planilha de {MESES[Number(m) - 1]}
            </button>
          )}
        </>
      )}
      <div style={{ height: 40 }} />
    </div>
  );
}
