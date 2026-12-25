import React, { useState, useEffect } from 'react';
import { S, t, display } from './base.js';
import { chamar } from './dados.js';
import { ChipStatus } from './componentes.jsx';

/* Lista da semana dos envios: as datas (fechamento, divulgação das cotações, prazo do pagamento, coleta),
   os pedidos que entraram nela e a lista para imprimir. Horários de Brasília (UTC−3), seja qual for o fuso do computador. */

const FUSO = 3 * 3600000;
const dois = (n) => String(n).padStart(2, '0');
const SEMANA = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];

function paraCampo(ms) {
  if (!ms) return '';
  const d = new Date(ms - FUSO);
  return `${d.getUTCFullYear()}-${dois(d.getUTCMonth() + 1)}-${dois(d.getUTCDate())}T${dois(d.getUTCHours())}:${dois(d.getUTCMinutes())}`;
}
function doCampo(v) {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(v || '');
  return m ? Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]) + FUSO : NaN;
}
export function quandoBr(ms) {
  if (!ms) return '';
  const d = new Date(ms - FUSO);
  return `${SEMANA[d.getUTCDay()]} ${dois(d.getUTCDate())}/${dois(d.getUTCMonth() + 1)} às ${dois(d.getUTCHours())}:${dois(d.getUTCMinutes())}`;
}

const PAGOS = ['pago', 'etiqueta', 'postado', 'entregue'];
function situacaoNaLista(f, lista, agora) {
  if (f.status === 'cancelado') return { txt: 'Cancelado', cor: 'neutral' };
  if (PAGOS.includes(f.status)) {
    if (f.status === 'pago') return { txt: 'Pago · etiqueta saindo', cor: 'green' };
    if (f.status === 'etiqueta') return { txt: 'Etiqueta pronta', cor: 'green' };
    return { txt: f.status === 'postado' ? 'Postado' : 'Entregue', cor: 'neutral' };
  }
  if (agora < lista.divulgacao) return { txt: 'Esperando a cotação', cor: 'neutral' };
  if (agora > lista.pagamento) return { txt: 'Não pagou no prazo · vai na próxima coleta', cor: 'amber' };
  return { txt: f.status === 'aguardando_pagamento' ? 'Pagando' : 'Escolhendo o frete', cor: 'amber' };
}

const escapar = (s) => String(s === null || s === undefined ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

function imprimir(lista, pedidos, agora) {
  const linhas = pedidos
    .map((f, i) => {
      const s = situacaoNaLista(f, lista, agora);
      const pecas = (f.itens || f.pecas || []).map((p) => escapar(p.nome)).join('<br>');
      const serv = f.servico ? `${escapar(f.servico.empresa)} ${escapar(f.servico.nome)}` : '—';
      return `<tr><td>${i + 1}</td><td><strong>${escapar(f.clienteNome)}</strong><br><small>${escapar(f.whatsapp || '')}</small></td><td>${escapar([f.cidade, f.uf].filter(Boolean).join('/') || '—')}</td><td>${pecas || '—'}</td><td>${serv}</td><td>${escapar(s.txt)}${f.rastreio && f.rastreio.codigo ? `<br><small>${escapar(f.rastreio.codigo)}</small>` : ''}</td><td class="ok"></td></tr>`;
    })
    .join('');
  const w = window.open('', '_blank');
  if (!w) return false;
  w.document.write(`<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>${escapar(lista.nome)}</title><style>
    body{font-family:system-ui,sans-serif;color:#222;margin:24px}h1{font-size:22px;margin:0 0 4px}p{margin:0 0 14px;font-size:13px;color:#555}
    table{width:100%;border-collapse:collapse;font-size:13px}th,td{border:1px solid #bbb;padding:6px 8px;text-align:left;vertical-align:top}
    th{background:#f2f2f2}td.ok{width:34px}small{color:#666}@media print{body{margin:10mm}}</style></head><body>
    <h1>${escapar(lista.nome)}</h1>
    <p>Abertura ${escapar(quandoBr(lista.abertura))} · Fechamento ${escapar(quandoBr(lista.fechamento))} · Cotações ${escapar(quandoBr(lista.divulgacao))} · Pagamento até ${escapar(quandoBr(lista.pagamento))} · Coleta ${escapar(quandoBr(lista.coleta))} · ${pedidos.length} ${pedidos.length === 1 ? 'pedido' : 'pedidos'}</p>
    <table><thead><tr><th>#</th><th>Cliente</th><th>Cidade</th><th>Peças</th><th>Transportadora</th><th>Situação</th><th>✓</th></tr></thead><tbody>${linhas || '<tr><td colspan="7">Nenhum pedido nesta lista.</td></tr>'}</tbody></table>
    <script>window.onload=function(){window.print()}</` + `script></body></html>`);
  w.document.close();
  return true;
}

const C = {
  cartao: { background: t.surface, border: `1px solid ${t.line}`, borderRadius: 18, padding: '18px 20px', margin: '14px 20px 0' },
  topo: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' },
  titulo: { fontFamily: display, fontWeight: 600, fontSize: 24, color: t.ink, display: 'flex', alignItems: 'center', gap: 10, margin: 0 },
  selo: (aberta) => ({ fontFamily: 'inherit', fontSize: 12, fontWeight: 500, padding: '2px 9px', borderRadius: 20, background: aberta ? t.greenSoft : t.line, color: aberta ? t.green : t.inkSoft }),
  botoes: { display: 'flex', gap: 8, flexWrap: 'wrap' },
  btnClaro: { background: t.surface, border: `1px solid ${t.line}`, borderRadius: 22, padding: '10px 16px', fontSize: 14, color: t.ink, fontFamily: 'inherit', cursor: 'pointer' },
  btnEscuro: { background: t.ink, border: `1px solid ${t.ink}`, borderRadius: 22, padding: '10px 16px', fontSize: 14, color: '#FFFEFB', fontFamily: 'inherit', cursor: 'pointer' },
  grade: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', columnGap: 18 },
  resumo: { display: 'flex', gap: 14, flexWrap: 'wrap', fontSize: 14, color: t.inkSoft, marginTop: 16, paddingTop: 14, borderTop: `1px solid ${t.line}` },
  pedido: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, width: '100%', background: 'none', border: 'none', borderTop: `1px solid ${t.line}`, padding: '10px 0', textAlign: 'left', fontFamily: 'inherit', cursor: 'pointer', color: t.ink },
};

export function ListaDaSemana({ fretes, ligada, agora, onFlash, abrirFrete, irParaAjustes }) {
  const [dados, setDados] = useState(null); // { atual, listas }
  const [escolhida, setEscolhida] = useState('');
  const [form, setForm] = useState(null);
  const [erro, setErro] = useState('');
  const [ocupado, setOcupado] = useState('');
  const [verPedidos, setVerPedidos] = useState(false);

  const carregar = async (manter) => {
    try {
      const r = await chamar('listarListas');
      setDados(r);
      const id = manter && r.listas.some((l) => l.id === manter) ? manter : r.atual || (r.listas[0] && r.listas[0].id) || '';
      setEscolhida(id);
    } catch (e) {
      setErro(e.message);
    }
  };
  useEffect(() => {
    if (ligada) carregar();
  }, [ligada]);

  const lista = dados && dados.listas.find((l) => l.id === escolhida);
  useEffect(() => {
    if (lista) setForm({ nome: lista.nome, abertura: paraCampo(lista.abertura), fechamento: paraCampo(lista.fechamento), divulgacao: paraCampo(lista.divulgacao), pagamento: paraCampo(lista.pagamento), coleta: paraCampo(lista.coleta) });
  }, [lista && lista.id, lista && lista.abertura, lista && lista.fechamento, lista && lista.divulgacao, lista && lista.pagamento, lista && lista.coleta, lista && lista.nome]);

  if (!ligada) {
    return (
      <div style={{ ...C.cartao, fontSize: 14, color: t.inkSoft, lineHeight: 1.5 }}>
        Quer juntar os envios numa lista por semana (fechamento, divulgação das cotações e coleta)? Ligue em Ajustes, no bloco Área das clientes.{' '}
        <button style={S.linkRose} onClick={irParaAjustes}>
          Ligar a lista da semana
        </button>
      </div>
    );
  }
  if (!dados || !lista || !form) {
    return <div style={{ ...C.cartao, fontSize: 14, color: erro ? t.red : t.inkSoft }}>{erro || 'Carregando a lista da semana…'}</div>;
  }

  const aberta = lista.status === 'aberta';
  const pedidos = fretes.filter((f) => f.listaId === lista.id && f.status !== 'cancelado').sort((a, b) => String(a.clienteNome).localeCompare(String(b.clienteNome)));
  const pagos = pedidos.filter((f) => PAGOS.includes(f.status)).length;
  const atrasados = pedidos.filter((f) => !PAGOS.includes(f.status) && agora > lista.pagamento).length;

  const salvar = async () => {
    setErro('');
    const corpo = { id: lista.id, nome: form.nome };
    corpo.abertura = form.abertura ? doCampo(form.abertura) : '';
    for (const k of ['fechamento', 'divulgacao', 'pagamento', 'coleta']) {
      corpo[k] = doCampo(form[k]);
      if (!Number.isFinite(corpo[k])) return setErro('Preencha todas as datas.');
    }
    setOcupado('salvar');
    try {
      await chamar('salvarLista', corpo);
      await carregar(lista.id);
      onFlash('Datas salvas');
    } catch (e) {
      setErro(e.message);
    } finally {
      setOcupado('');
    }
  };
  const fechar = async () => {
    if (!window.confirm(`Fechar "${lista.nome}" agora? Os próximos pedidos de envio vão para a lista seguinte.`)) return;
    setOcupado('fechar');
    try {
      await chamar('fecharLista', { id: lista.id });
      await carregar(lista.id);
      onFlash('Lista fechada');
    } catch (e) {
      setErro(e.message);
    } finally {
      setOcupado('');
    }
  };
  const campo = (k, rotulo, ajuda) => (
    <div>
      <label style={S.label} htmlFor={`lista-${k}`}>
        {rotulo}
      </label>
      <input id={`lista-${k}`} type={k === 'nome' ? 'text' : 'datetime-local'} style={S.input} value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })} />
      {ajuda && <p style={{ ...S.ajuda, fontSize: 12 }}>{ajuda}</p>}
    </div>
  );

  return (
    <section style={C.cartao} aria-label="Lista da semana">
      <div style={C.topo}>
        <h2 style={C.titulo}>
          {lista.nome}
          <span style={C.selo(aberta)}>{aberta ? 'aberta' : 'fechada'}</span>
        </h2>
        <div style={C.botoes}>
          <button style={C.btnClaro} onClick={() => imprimir(lista, pedidos, agora) || onFlash('Libere as janelas (pop-up) deste site para imprimir')}>
            Lista para impressão
          </button>
          {aberta && (
            <button style={C.btnEscuro} disabled={!!ocupado} onClick={fechar}>
              {ocupado === 'fechar' ? 'Fechando…' : 'Fechar lista'}
            </button>
          )}
        </div>
      </div>
      {dados.listas.length > 1 && (
        <select aria-label="Escolher a semana" style={{ ...S.input, marginTop: 12, padding: '9px 12px', fontSize: 14, width: 'auto' }} value={lista.id} onChange={(e) => setEscolhida(e.target.value)}>
          {dados.listas.map((l) => (
            <option key={l.id} value={l.id}>
              {l.nome} {l.status === 'aberta' ? '(aberta)' : ''}
            </option>
          ))}
        </select>
      )}
      <div style={C.grade}>
        {campo('nome', 'Nome da lista')}
        {campo('abertura', 'Abertura dos pedidos', 'Antes disso o botão de pedir envio fica desligado para as clientes.')}
        {campo('fechamento', 'Fechamento', aberta ? 'A lista fecha sozinha neste horário.' : 'Depois disso, os pedidos vão para a lista seguinte.')}
        {campo('divulgacao', 'Divulgação das cotações', 'A partir daqui a cliente vê o frete, escolhe a transportadora e paga.')}
        {campo('pagamento', 'Pagamento do frete até', 'Quem pagar depois ainda pode pagar, mas vai na coleta seguinte.')}
        {campo('coleta', 'Coleta')}
      </div>
      {erro && <p style={S.erro}>{erro}</p>}
      <button style={{ ...C.btnEscuro, marginTop: 16, padding: '11px 20px' }} disabled={!!ocupado} onClick={salvar}>
        {ocupado === 'salvar' ? 'Salvando…' : 'Salvar datas'}
      </button>

      <div style={C.resumo}>
        <span>
          <strong style={{ color: t.ink }}>{pedidos.length}</strong> {pedidos.length === 1 ? 'pedido' : 'pedidos'}
        </span>
        <span>
          <strong style={{ color: t.ink }}>{pagos}</strong> {pagos === 1 ? 'pago' : 'pagos'}
        </span>
        {agora > lista.pagamento && atrasados > 0 && (
          <span style={{ color: t.amber }}>
            {atrasados} sem pagar no prazo
          </span>
        )}
        {agora < (lista.abertura || 0) && <span>pedidos abrem {quandoBr(lista.abertura)}</span>}
        {agora < lista.divulgacao && <span>cotações saem {quandoBr(lista.divulgacao)}</span>}
        {pedidos.length > 0 && (
          <button style={S.linkRose} onClick={() => setVerPedidos(!verPedidos)} aria-expanded={verPedidos}>
            {verPedidos ? 'Esconder pedidos' : 'Ver pedidos'}
          </button>
        )}
      </div>
      {verPedidos && (
        <div style={{ marginTop: 6 }}>
          {pedidos.map((f) => {
            const s = situacaoNaLista(f, lista, agora);
            return (
              <button key={f.id} style={C.pedido} onClick={() => abrirFrete(f.id)}>
                <span style={{ minWidth: 0 }}>
                  <span style={{ fontWeight: 500 }}>{f.clienteNome}</span>
                  <span style={{ display: 'block', fontSize: 13, color: t.inkSoft }}>
                    {(f.itens || []).length} {(f.itens || []).length === 1 ? 'peça' : 'peças'}
                    {f.cidade ? ` · ${f.cidade}/${f.uf}` : ''}
                    {f.servico ? ` · ${f.servico.empresa} ${f.servico.nome}` : ''}
                  </span>
                </span>
                <ChipStatus cor={s.cor}>{s.txt}</ChipStatus>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
