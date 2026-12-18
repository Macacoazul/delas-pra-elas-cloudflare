/*
 * As seções da loja (só a dona): Painel, Pagamentos e Relatórios.
 * Fretes e postagens (a esteira do link até a entrega) ficam em fretes.jsx. Aqui tudo é calculado no navegador, com os dados que a tela já tem:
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
    if (f.tipo !== 'pecas' && ['pago', 'etiqueta', 'postado', 'entregue'].includes(f.status)) c.fretesPagos += 1;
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
        <Numero rotulo="Falta enviar" valor={paraEtiqueta.length + paraPostar.length} detalhe={`${paraEtiqueta.length} sem etiqueta, ${paraPostar.length} para postar`} onClick={() => irPara('fretes', paraEtiqueta.length ? 'etiqueta' : 'postar')} />
        <Numero rotulo="A caminho" valor={caminho.length} detalhe="postados, ainda não entregues" onClick={() => irPara('fretes', 'caminho')} />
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
    ? c.linkAberto.tipo === 'pecas'
      ? { txt: 'Pagando as peças pelo site', cor: 'amber' }
      : { txt: c.linkAberto.pagamento ? 'Link enviado: esperando pagar' : 'Link enviado: falta escolher o frete', cor: 'amber' }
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

/* gráficos simples em SVG, nas cores da logo */
function BarrasDasLives({ lives }) {
  const dados = [...lives].sort((a, b) => a.data.localeCompare(b.data));
  const max = Math.max(1, ...dados.map((l) => l.total));
  const larg = Math.max(dados.length * 64, 320);
  const alt = 190;
  const base = 150;
  return (
    <div style={{ overflowX: 'auto', marginTop: 6 }}>
      <svg viewBox={`0 0 ${larg} ${alt}`} width={larg} height={alt} role="img" aria-label="Vendas por live">
        {[0.25, 0.5, 0.75, 1].map((q) => (
          <line key={q} x1="0" x2={larg} y1={base - q * 120} y2={base - q * 120} stroke={t.line} strokeWidth="1" />
        ))}
        {dados.map((l, i) => {
          const x = i * 64 + 14;
          const hTotal = (l.total / max) * 120;
          const hPago = ((l.total - l.aberto) / max) * 120;
          return (
            <g key={l.data}>
              <title>{`Live ${diaMes(l.data)}: ${brlCentavos(l.total)} (${brlCentavos(l.total - l.aberto)} pago)`}</title>
              <rect x={x} y={base - hTotal} width="36" height={hTotal} rx="6" fill={t.roseSoft} stroke={t.gold} strokeWidth="1" />
              {hPago > 0 && <rect x={x} y={base - hPago} width="36" height={hPago} rx="6" fill={t.gold} />}
              <text x={x + 18} y={base - hTotal - 7} textAnchor="middle" fontSize="11" fill={t.inkSoft}>
                {Math.round(l.total / 100)}
              </text>
              <text x={x + 18} y={base + 18} textAnchor="middle" fontSize="12" fill={t.ink}>
                {diaMes(l.data)}
              </text>
              <text x={x + 18} y={base + 33} textAnchor="middle" fontSize="10.5" fill={t.inkFaint}>
                {l.pecas} pç
              </text>
            </g>
          );
        })}
      </svg>
      <div style={{ display: 'flex', gap: 16, fontSize: 12.5, color: t.inkSoft, marginTop: 2 }}>
        <span>
          <span style={{ display: 'inline-block', width: 10, height: 10, borderRadius: 3, background: t.gold, marginRight: 6 }} />
          pago
        </span>
        <span>
          <span style={{ display: 'inline-block', width: 10, height: 10, borderRadius: 3, background: t.roseSoft, border: `1px solid ${t.gold}`, marginRight: 6 }} />
          falta pagar (valores em R$)
        </span>
      </div>
    </div>
  );
}

function Anel({ parte, total, rotulo }) {
  const p = total ? Math.min(1, parte / total) : 0;
  const r = 44;
  const c = 2 * Math.PI * r;
  return (
    <svg viewBox="0 0 110 110" width="110" height="110" role="img" aria-label={rotulo}>
      <circle cx="55" cy="55" r={r} fill="none" stroke={t.roseSoft} strokeWidth="12" />
      <circle cx="55" cy="55" r={r} fill="none" stroke={t.gold} strokeWidth="12" strokeLinecap="round" strokeDasharray={`${c * p} ${c}`} transform="rotate(-90 55 55)" />
      <text x="55" y="61" textAnchor="middle" fontSize="20" fontWeight="600" fill={t.ink} style={{ fontFamily: display }}>
        {Math.round(p * 100)}%
      </text>
    </svg>
  );
}

function BarraHorizontal({ nome, valor, max, detalhe }) {
  return (
    <div style={{ padding: '8px 0' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14.5, gap: 10 }}>
        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{nome}</span>
        <span style={{ color: t.inkSoft, whiteSpace: 'nowrap' }}>{detalhe}</span>
      </div>
      <div style={{ height: 8, background: t.roseSoft, borderRadius: 4, marginTop: 6 }}>
        <div style={{ height: 8, width: `${Math.max(3, (valor / Math.max(1, max)) * 100)}%`, background: t.gold, borderRadius: 4 }} />
      </div>
    </div>
  );
}

function Variacao({ atual, anterior }) {
  if (!anterior) return <span style={{ color: t.inkFaint }}>sem mês anterior para comparar</span>;
  const v = Math.round(((atual - anterior) / anterior) * 100);
  return <span style={{ color: v >= 0 ? t.green : t.red }}>{`${v >= 0 ? '▲' : '▼'} ${Math.abs(v)}% em relação ao mês anterior`}</span>;
}

const cartao = { background: t.surface, border: `1px solid ${t.line}`, borderRadius: 18, padding: '16px 18px', marginTop: 14 };

export function Relatorios({ dados, fretes, carregouDados, agora }) {
  const [mes, setMes] = useState(() => new Date(agora - 3 * 3600e3).toISOString().slice(0, 7));
  const mesAnterior = (() => {
    const [a2, m2] = mes.split('-').map(Number);
    return new Date(Date.UTC(a2, m2 - 2, 1)).toISOString().slice(0, 7);
  })();
  const andar = (n) => {
    const [a2, m2] = mes.split('-').map(Number);
    setMes(new Date(Date.UTC(a2, m2 - 1 + n, 1)).toISOString().slice(0, 7));
  };
  const r = useMemo(() => {
    const pecasDe = (mm) => (dados.vendas || []).filter((v) => v.data && v.data.startsWith(mm) && !v.brinde && Number(v.valor) > 0);
    const vendas = (dados.vendas || []).filter((v) => v.data && v.data.startsWith(mes));
    const pecas = pecasDe(mes);
    const vendido = pecas.reduce((x, v) => x + centavos(v.valor), 0);
    const vendidoAntes = pecasDe(mesAnterior).reduce((x, v) => x + centavos(v.valor), 0);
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
    for (const v of pecas) {
      const c = porCliente.get(v.clienteId) || { total: 0, n: 0 };
      c.total += centavos(v.valor);
      c.n += 1;
      porCliente.set(v.clienteId, c);
    }
    const top = [...porCliente.entries()].sort((a, b) => b[1].total - a[1].total).slice(0, 6).map(([id, c]) => ({ nome: (clientes.get(id) || {}).nome || '(apagada)', ...c }));
    const estampas = new Map((dados.estampas || []).map((e) => [e.id, e]));
    const farm = new Map();
    for (const v of pecas.filter((x) => x.estampaId)) {
      const e = farm.get(v.estampaId) || { nome: (estampas.get(v.estampaId) || {}).nome || 'Estampa apagada', n: 0, total: 0 };
      e.n += 1;
      e.total += centavos(v.valor);
      farm.set(v.estampaId, e);
    }
    const doMes = (f) => new Date((f.pagamento && f.pagamento.pagoEm) || f.atualizadoEm || f.criadoEm || 0).toISOString().startsWith(mes);
    const pagos = fretes.filter((f) => ['pago', 'etiqueta', 'postado', 'entregue', 'quitado'].includes(f.status) && doMes(f));
    return {
      vendas, vendido, vendidoAntes, recebido, brindes, compradoras: compradoras.size, novas, pecas: pecas.length,
      ticket: compradoras.size ? Math.round(vendido / compradoras.size) : 0,
      lives: [...porLive.values()].sort((a, b) => b.data.localeCompare(a.data)),
      top, farm: [...farm.values()].sort((a, b) => b.n - a.n),
      pagos: pagos.filter((f) => f.tipo !== 'pecas').length,
      freteCobrado: pagos.reduce((x, f) => x + ((f.servico && f.servico.precoCentavos) || 0), 0),
      online: pagos.reduce((x, f) => x + ((f.pagamento && f.pagamento.valorCentavos) || 0), 0),
    };
  }, [dados, fretes, mes]);
  const [ano, m] = mes.split('-');
  const nomeDoMes = MESES[Number(m) - 1];
  const nomeMes = `${nomeDoMes[0].toUpperCase()}${nomeDoMes.slice(1)} de ${ano}`;
  const atual = mes >= new Date(agora - 3 * 3600e3).toISOString().slice(0, 7);

  return (
    <div style={E.pagina}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 4 }}>
        <button style={{ ...E.botaoPequeno, padding: '6px 12px', fontSize: 18 }} onClick={() => andar(-1)} aria-label="Mês anterior">‹</button>
        <span style={{ fontFamily: display, fontWeight: 600, fontSize: 26, flex: 1, textAlign: 'center' }}>{nomeMes}</span>
        <button style={{ ...E.botaoPequeno, padding: '6px 12px', fontSize: 18, opacity: atual ? 0.3 : 1 }} disabled={atual} onClick={() => andar(1)} aria-label="Próximo mês">›</button>
      </div>
      {!carregouDados ? (
        <p style={E.subtitulo}>Carregando as vendas…</p>
      ) : !r.pecas ? (
        <div style={{ ...cartao, textAlign: 'center', padding: '36px 18px' }}>
          <p style={S.emptyTitle}>Nenhuma venda em {MESES[Number(m) - 1]}</p>
          <p style={S.emptyTxt}>As peças lançadas nas lives deste mês aparecem aqui.</p>
        </div>
      ) : (
        <>
          <div style={{ ...cartao, display: 'flex', alignItems: 'center', gap: 20, flexWrap: 'wrap', background: t.ink, borderColor: t.ink, color: '#FFFEFB' }}>
            <div style={{ flex: '1 1 220px' }}>
              <div style={{ fontSize: 14, opacity: 0.75 }}>Vendido no mês</div>
              <div style={{ fontFamily: display, fontWeight: 600, fontSize: 46, lineHeight: 1.05, color: '#E2BE84' }}>{brlCentavos(r.vendido)}</div>
              <div style={{ fontSize: 13.5, marginTop: 4, background: '#FFFEFB', display: 'inline-block', padding: '3px 9px', borderRadius: 8 }}>
                <Variacao atual={r.vendido} anterior={r.vendidoAntes} />
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, auto)', gap: '6px 24px', fontSize: 13.5 }}>
              {[
                [r.pecas, 'peças'],
                [r.lives.length, r.lives.length === 1 ? 'live' : 'lives'],
                [r.compradoras, 'clientes'],
              ].map(([n, rot]) => (
                <div key={rot}>
                  <div style={{ fontFamily: display, fontWeight: 600, fontSize: 30, lineHeight: 1 }}>{n}</div>
                  <div style={{ opacity: 0.75 }}>{rot}</div>
                </div>
              ))}
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 14 }}>
            <div style={{ ...cartao, display: 'flex', alignItems: 'center', gap: 16 }}>
              <Anel parte={r.recebido} total={r.vendido} rotulo="Parte já paga" />
              <div>
                <div style={{ fontSize: 13.5, color: t.inkSoft }}>Já pago</div>
                <div style={{ fontFamily: display, fontWeight: 600, fontSize: 26 }}>{brlCentavos(r.recebido)}</div>
                <div style={{ fontSize: 13, color: r.vendido - r.recebido ? t.amber : t.green }}>falta {brlCentavos(r.vendido - r.recebido)}</div>
              </div>
            </div>
            <div style={cartao}>
              <div style={{ fontSize: 13.5, color: t.inkSoft }}>Gasto médio por cliente</div>
              <div style={{ fontFamily: display, fontWeight: 600, fontSize: 26 }}>{brlCentavos(r.ticket)}</div>
              <div style={{ fontSize: 13, color: t.inkSoft }}>{plural(r.novas, 'cliente nova', 'clientes novas')} no mês</div>
              <div style={{ fontSize: 13, color: t.inkSoft }}>{r.brindes ? `${brlCentavos(r.brindes)} em brindes` : 'nenhum brinde'}</div>
            </div>
            <div style={cartao}>
              <div style={{ fontSize: 13.5, color: t.inkSoft }}>Pago pelo site</div>
              <div style={{ fontFamily: display, fontWeight: 600, fontSize: 26 }}>{brlCentavos(r.online)}</div>
              <div style={{ fontSize: 13, color: t.inkSoft }}>{plural(r.pagos, 'pacote', 'pacotes')}, {brlCentavos(r.freteCobrado)} de frete</div>
            </div>
          </div>

          <div style={cartao}>
            <h2 style={{ ...E.secao, margin: '0 0 4px' }}>Vendas por live</h2>
            <BarrasDasLives lives={r.lives} />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 14 }}>
            <div style={cartao}>
              <h2 style={{ ...E.secao, margin: '0 0 4px' }}>Quem mais comprou</h2>
              {r.top.map((c, i) => (
                <BarraHorizontal key={i} nome={`${i + 1}. ${c.nome}`} valor={c.total} max={r.top[0].total} detalhe={`${brlCentavos(c.total)} · ${plural(c.n, 'peça', 'peças')}`} />
              ))}
            </div>
            {r.farm.length > 0 && (
              <div style={cartao}>
                <h2 style={{ ...E.secao, margin: '0 0 4px' }}>Farm: estampas vendidas</h2>
                {r.farm.map((e, i) => (
                  <BarraHorizontal key={i} nome={e.nome} valor={e.n} max={r.farm[0].n} detalhe={`${plural(e.n, 'peça', 'peças')} · ${brlCentavos(e.total)}`} />
                ))}
              </div>
            )}
          </div>

          <div style={cartao}>
            <h2 style={{ ...E.secao, margin: '0 0 4px' }}>Lives do mês</h2>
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
            <button style={{ ...S.ctaGhost, marginTop: 16 }} onClick={() => baixarCsv(csvVendas(r.vendas, dados.clientes || []), `vendas-${mes}.csv`)}>
              Baixar a planilha de {MESES[Number(m) - 1]}
            </button>
          </div>
        </>
      )}
      <div style={{ height: 40 }} />
    </div>
  );
}
