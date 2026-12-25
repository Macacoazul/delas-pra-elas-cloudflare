import React, { useState } from 'react';
import { S, t, display, brlCentavos, dataHora, waLink } from './base.js';
import { chamar } from './dados.js';
import { ChipStatus } from './componentes.jsx';

/* Blocos de Fretes e postagens que não são uma lista simples de fretes:
   Sacolinhas ativas (peças pagas, sem pedido de envio) e Prontos para embalar (frete pago: o que vai no pacote + etiqueta). */

const C = {
  cartao: { background: t.surface, border: `1px solid ${t.line}`, borderRadius: 16, padding: '14px 16px', marginBottom: 10 },
  topo: { display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 10 },
  nome: { fontFamily: display, fontSize: 19, fontWeight: 600, color: t.ink, background: 'none', border: 'none', padding: 0, cursor: 'pointer', textAlign: 'left' },
  sub: { fontSize: 13, color: t.inkSoft, marginTop: 2 },
  pecas: { listStyle: 'none', margin: '10px 0 0', padding: 0, borderTop: `1px solid ${t.line}` },
  peca: { display: 'flex', justifyContent: 'space-between', gap: 10, fontSize: 14, padding: '7px 0', borderBottom: `1px solid ${t.line}`, color: t.ink },
  acoes: { display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 },
  btn: { ...S.ctaGhost, marginTop: 0, width: 'auto', flex: '1 1 160px', padding: '11px 14px', fontSize: 14 },
  btnForte: { ...S.cta, marginTop: 0, width: 'auto', flex: '1 1 160px', padding: '11px 14px', fontSize: 14 },
};

const primeiroNome = (s) => String(s || '').trim().split(/\s+/)[0] || '';
const dataBr = (iso) => (/^\d{4}-\d{2}-\d{2}$/.test(iso || '') ? `${iso.slice(8, 10)}/${iso.slice(5, 7)}` : '');

export function SacolinhasAtivas({ dados, erro }) {
  if (erro) return <p style={{ ...S.erro, margin: '0 20px' }}>{erro}</p>;
  if (!dados) return <div style={S.empty}><p style={S.emptyTxt}>Carregando…</p></div>;
  if (!dados.clientes.length) {
    return (
      <div style={S.empty}>
        <p style={S.emptyTitle}>Nenhuma sacolinha juntando peças</p>
        <p style={S.emptyTxt}>Quando uma cliente pagar peças e ainda não pedir o envio, ela aparece aqui.</p>
      </div>
    );
  }
  return (
    <div style={{ padding: '0 20px' }}>
      <p style={{ ...S.ajuda, marginTop: 0 }}>Pagaram as peças e ainda não pediram o envio. As peças ficam guardadas aqui até elas pedirem.</p>
      {dados.clientes.map((c) => (
        <article key={c.clienteId} style={C.cartao}>
          <div style={C.topo}>
            <span style={{ ...C.nome, cursor: 'default' }}>{c.nome}</span>
            <strong style={{ fontSize: 15 }}>{brlCentavos(c.totalCentavos)}</strong>
          </div>
          <p style={C.sub}>
            {c.pecas.length} {c.pecas.length === 1 ? 'peça paga' : 'peças pagas'} · juntando desde {dataBr(c.desde)}
          </p>
          <ul style={C.pecas}>
            {c.pecas.map((p) => (
              <li key={p.id} style={C.peca}>
                <span>
                  {p.nome}
                  {p.codigo ? <span style={{ color: t.inkFaint }}> · cód. {p.codigo}</span> : null}
                  {p.prazoVencido ? <span style={{ color: t.amber }}> · prazo de envio passou</span> : null}
                </span>
                <span style={{ whiteSpace: 'nowrap' }}>{brlCentavos(p.valorCentavos)}</span>
              </li>
            ))}
          </ul>
          {c.whatsapp && (
            <div style={C.acoes}>
              <a
                style={C.btn}
                href={waLink(c.whatsapp, `Oi ${primeiroNome(c.nome)}! Suas peças pagas estão guardadas na sacolinha. Quando quiser receber, é só pedir o envio na Minha central.`)}
                target="_blank"
                rel="noopener noreferrer"
              >
                Lembrar pelo WhatsApp
              </a>
            </div>
          )}
        </article>
      ))}
    </div>
  );
}

/** Pedido com frete pago: tudo o que vai no pacote, a etiqueta e a postagem. */
export function CartaoEmbalar({ f, situacao, onAbrir, onFlash, aoMudar }) {
  const [ocupado, setOcupado] = useState('');
  const noPacote = [...(Array.isArray(f.pecas) ? f.pecas : []), ...(Array.isArray(f.itens) ? f.itens : [])];
  const etiquetaPronta = f.etiqueta && f.etiqueta.etapa === 'gerada';
  const destino = f.cidade ? `${f.cidade}/${f.uf}` : '';

  const imprimir = async () => {
    const janela = window.open('', '_blank'); // abre já no clique: depois do await o navegador bloquearia
    setOcupado('imprimir');
    try {
      const r = await chamar('urlEtiqueta', { freteId: f.id });
      if (janela && /^https:\/\//.test(r.url)) janela.location.href = r.url;
      else onFlash('Libere as janelas (pop-up) deste site para imprimir');
    } catch (e) {
      if (janela) janela.close();
      onFlash(e.message);
    }
    setOcupado('');
  };
  const despachar = async () => {
    setOcupado('despachar');
    try {
      await chamar('marcarDespachado', { freteId: f.id });
      onFlash('Marcado como entregue à transportadora');
      aoMudar();
    } catch (e) {
      onFlash(e.message);
    }
    setOcupado('');
  };

  return (
    <article style={{ ...C.cartao, ...(f.status === 'pago' ? { borderColor: t.green } : {}) }}>
      <div style={C.topo}>
        <button style={C.nome} onClick={() => onAbrir(f.id)}>
          {f.clienteNome}
        </button>
        {f.servico && <span style={{ fontSize: 14, color: t.inkSoft }}>{brlCentavos(f.servico.precoCentavos)}</span>}
      </div>
      <p style={C.sub}>{[f.servico ? `${f.servico.empresa} ${f.servico.nome}` : '', destino, f.pagamento && f.pagamento.pagoEm ? `pago ${dataHora(f.pagamento.pagoEm)}` : ''].filter(Boolean).join(' · ')}</p>
      <div style={{ marginTop: 8 }}>
        <ChipStatus cor={situacao.cor}>{situacao.txt}</ChipStatus>
      </div>
      <ul style={C.pecas} aria-label="O que vai no pacote">
        {noPacote.length ? (
          noPacote.map((p, i) => (
            <li key={p.id || i} style={C.peca}>
              <span>☐ {p.nome}</span>
              <span style={{ whiteSpace: 'nowrap', color: t.inkSoft }}>{brlCentavos(p.centavos)}</span>
            </li>
          ))
        ) : (
          <li style={{ ...C.peca, color: t.inkSoft }}>{f.conteudo || 'Peças combinadas com a cliente'}</li>
        )}
      </ul>
      <div style={C.acoes}>
        {f.status === 'pago' && (
          <button style={C.btnForte} onClick={() => onAbrir(f.id)}>
            Gerar etiqueta
          </button>
        )}
        {etiquetaPronta && (
          <button style={C.btnForte} disabled={!!ocupado} onClick={imprimir}>
            {ocupado === 'imprimir' ? 'Abrindo…' : 'Imprimir etiqueta'}
          </button>
        )}
        {f.status === 'etiqueta' && !f.despachadoEm && (
          <button style={C.btn} disabled={!!ocupado} onClick={despachar}>
            {ocupado === 'despachar' ? 'Marcando…' : 'Entregue à transportadora'}
          </button>
        )}
      </div>
    </article>
  );
}
