/* Encerrar a live: o resumo do dia e a cobrança de quem ainda falta pagar. */
import React, { useState } from 'react';
import { t, S, display } from '../estilos.js';
import { brl, dataCurta } from '../util.js';
import { fechamentoDaLive, mensagemDaLive, numeroDoWhatsapp, linkDoWhatsapp } from '../mensagens.js';

const st = {
  numeros: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, margin: '4px 0 18px' },
  caixa: { background: t.surface, border: `1px solid ${t.line}`, borderRadius: 10, padding: '10px 8px', textAlign: 'center' },
  valor: { fontFamily: display, fontWeight: 600, fontSize: 21, color: t.ink },
  rotulo: { fontSize: 12, color: t.inkSoft, marginTop: 2 },
  titulo: { fontSize: 13, color: t.inkSoft, textTransform: 'uppercase', letterSpacing: 0.6, margin: '6px 0 8px' },
  cliente: { background: t.surface, border: `1px solid ${t.line}`, borderRadius: 12, padding: 12, marginBottom: 10 },
  linha: { display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 10 },
  nome: { fontSize: 15, color: t.ink, fontWeight: 500, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  falta: { fontSize: 15, color: t.amber, flexShrink: 0 },
  sub: { fontSize: 13, color: t.inkSoft, marginTop: 2 },
  acoes: { display: 'flex', gap: 8, marginTop: 10 },
  botao: { flex: 1, borderRadius: 9, padding: '10px 8px', fontSize: 14, border: `1px solid ${t.line}`, background: t.surface, color: t.ink },
  botaoWhats: { flex: 1.4, borderRadius: 9, padding: '10px 8px', fontSize: 14, border: 'none', background: t.green, color: '#fff' },
  enviada: { fontSize: 12, color: t.green, marginTop: 8 },
  pagou: { display: 'flex', justifyContent: 'space-between', fontSize: 14, color: t.ink, padding: '9px 2px', borderBottom: `1px solid ${t.line}` },
};

function SheetEncerrar({ grupos, dia, config, onMarcarPago, onExportarDia, onClose, onFlash }) {
  const [enviadas, setEnviadas] = useState({});
  const [marcando, setMarcando] = useState('');
  const { faltam, pagaram, total, recebido, falta } = fechamentoDaLive(grupos);

  const anotar = (id) => setEnviadas((e) => ({ ...e, [id]: true }));

  const cobrar = (g) => {
    const aba = window.open(linkDoWhatsapp(g.cliente.whatsapp, mensagemDaLive(g, dia, config)), '_blank', 'noopener');
    if (aba) aba.opener = null;
    anotar(g.cliente.id);
  };

  const copiar = async (g) => {
    try {
      await navigator.clipboard.writeText(mensagemDaLive(g, dia, config));
      onFlash(`Mensagem de ${g.cliente.nome.split(' ')[0]} copiada`);
      anotar(g.cliente.id);
    } catch (e) {
      onFlash('Não deu para copiar. Use "Exportar lista dela" na tela da live.');
    }
  };

  const marcarPago = async (g) => {
    setMarcando(g.cliente.id);
    const ok = await onMarcarPago(g.vendas.filter((v) => !v.pago).map((v) => v.id));
    setMarcando('');
    if (ok) onFlash(`${g.cliente.nome.split(' ')[0]} marcada como paga`);
  };

  return (
    <div class="painel-fundo-folha" style={S.overlay} onClick={onClose}>
      <div class="painel-folha" style={S.sheet} onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Encerrar a live">
        <div style={S.sheetHead}>
          <span style={S.sheetTitle}>Live de {dataCurta(dia)}</span>
          <button style={S.linkBtn} onClick={onClose}>
            Fechar
          </button>
        </div>
        <div style={{ padding: '4px 20px 24px', overflowY: 'auto' }}>
          <div style={st.numeros}>
            <div style={st.caixa}>
              <div style={st.valor}>{brl(total)}</div>
              <div style={st.rotulo}>vendido</div>
            </div>
            <div style={st.caixa}>
              <div style={{ ...st.valor, color: t.green }}>{brl(recebido)}</div>
              <div style={st.rotulo}>recebido</div>
            </div>
            <div style={st.caixa}>
              <div style={{ ...st.valor, color: falta > 0 ? t.amber : t.green }}>{brl(falta)}</div>
              <div style={st.rotulo}>falta receber</div>
            </div>
          </div>

          {faltam.length === 0 ? (
            <p style={{ ...S.ok, margin: '0 0 18px' }}>Todo mundo já pagou. Live encerrada! 🎉</p>
          ) : (
            <>
              <p style={st.titulo}>
                Falta pagar ({faltam.length})
              </p>
              {faltam.map((g) => {
                const id = g.cliente.id;
                const temNumero = !!numeroDoWhatsapp(g.cliente.whatsapp);
                const pendentes = g.vendas.filter((v) => !v.pago).length;
                return (
                  <div key={id} style={st.cliente}>
                    <div style={st.linha}>
                      <span style={st.nome}>{g.cliente.nome}</span>
                      <span style={st.falta}>{brl(g.falta)}</span>
                    </div>
                    <div style={st.sub}>
                      {pendentes} {pendentes === 1 ? 'peça pendente' : 'peças pendentes'} de {g.vendas.filter((v) => !v.brinde).length}
                      {!temNumero && ' · sem WhatsApp no cadastro'}
                    </div>
                    <div style={st.acoes}>
                      {temNumero ? (
                        <button style={st.botaoWhats} onClick={() => cobrar(g)}>
                          Cobrar no WhatsApp
                        </button>
                      ) : (
                        <button style={st.botaoWhats} onClick={() => copiar(g)}>
                          Copiar mensagem
                        </button>
                      )}
                      <button style={st.botao} disabled={marcando === id} onClick={() => marcarPago(g)}>
                        {marcando === id ? 'Salvando…' : 'Já pagou'}
                      </button>
                    </div>
                    {enviadas[id] && <div style={st.enviada}>✓ mensagem enviada nesta tela</div>}
                  </div>
                );
              })}
            </>
          )}

          {pagaram.length > 0 && (
            <>
              <p style={{ ...st.titulo, marginTop: 14 }}>Já pagaram ({pagaram.length})</p>
              {pagaram.map((g) => (
                <div key={g.cliente.id} style={st.pagou}>
                  <span>{g.cliente.nome}</span>
                  <span style={{ color: t.green }}>{brl(g.total)}</span>
                </div>
              ))}
            </>
          )}

          <button style={{ ...S.ctaGhost, marginTop: 16 }} onClick={onExportarDia}>
            Exportar relatório do dia
          </button>
        </div>
      </div>
    </div>
  );
}

export { SheetEncerrar };
