/*
 * Farm: estampas com o mesmo código e o mesmo valor, em vários tamanhos (PP a GG).
 * Cadastra uma vez a quantidade de cada tamanho; na live é tocar no tamanho, digitar o nome e pronto:
 * a venda cai na cliente como "Estampa - TAMANHO" (entra na lista dela, no WhatsApp e na planilha).
 */
import React, { useMemo, useRef, useState, useEffect } from 'react';
import { t, S, display } from '../estilos.js';
import { norm, brl, parseMoney } from '../util.js';
import { TAMANHOS, estoqueDoFarm } from '../farm.js';


const st = {
  topo: { display: 'flex', alignItems: 'baseline', gap: 10, padding: '14px 20px 0' },
  topoNum: { fontFamily: display, fontWeight: 600, fontSize: 37, lineHeight: 1, color: t.ink },
  topoTxt: { fontSize: 14, color: t.inkSoft },
  busca: { margin: '12px 20px 0' },
  tamRow: { display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 8, padding: '12px 14px 4px' },
  chip: {
    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1, padding: '10px 2px 8px',
    border: `1.5px solid ${t.rose}`, borderRadius: 12, background: t.surface, color: t.ink, minHeight: 72,
  },
  chipVazio: { borderColor: t.line, background: t.bg, color: t.inkFaint },
  chipTam: { fontSize: 13, fontWeight: 600, letterSpacing: 0.4 },
  chipNum: { fontFamily: display, fontWeight: 600, fontSize: 28, lineHeight: 1.1, color: t.rose },
  chipDe: { fontSize: 11, color: t.inkFaint },
  barra: { height: 4, borderRadius: 2, background: t.line, margin: '6px 14px 0', overflow: 'hidden' },
  valor: { fontFamily: display, fontWeight: 600, fontSize: 32, color: t.ink, margin: '6px 0 2px' },
  cod: { fontSize: 13, color: t.inkSoft, marginLeft: 8, fontFamily: 'inherit' },
  grade: { display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 8 },
  qtdIn: { ...S.input, textAlign: 'center', padding: '12px 4px', fontSize: 17 },
};

function Farm({ estampas, vendas, clientes, onSalvar, onExcluir, onVender, onFlash }) {
  const [editar, setEditar] = useState(null); // { estampa? }
  const [vender, setVender] = useState(null); // { estampa, tamanho }
  const [verEsgotadas, setVerEsgotadas] = useState(false);
  const [busca, setBusca] = useState('');

  const lista = useMemo(() => estoqueDoFarm(estampas, vendas), [estampas, vendas]);
  const q = norm(busca);
  const visiveis = lista.filter((e) => (verEsgotadas || e.resta > 0) && (!q || norm(`${e.nome} ${e.codigo || ''}`).includes(q)));
  const esgotadas = lista.filter((e) => e.resta <= 0).length;
  const totais = lista.reduce((s, e) => ({ resta: s.resta + e.resta, vendido: s.vendido + e.vendido }), { resta: 0, vendido: 0 });

  return (
    <>
      {lista.length > 0 && (
        <div style={st.topo}>
          <span style={st.topoNum}>{totais.resta}</span>
          <span style={st.topoTxt}>
            {totais.resta === 1 ? 'peça na mão' : 'peças na mão'}
            {totais.vendido > 0 ? ` · ${totais.vendido} ${totais.vendido === 1 ? 'vendida' : 'vendidas'}` : ''}
          </span>
        </div>
      )}
      {lista.length > 4 && (
        <div style={st.busca}>
          <input style={S.input} value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar estampa ou código" aria-label="Buscar estampa" />
        </div>
      )}

      <main style={{ ...S.list, paddingTop: 14 }}>
        {lista.length === 0 ? (
          <div style={S.empty}>
            <p style={S.emptyTitle}>Nenhuma estampa cadastrada.</p>
            <p style={S.emptyTxt}>Cadastre a estampa uma vez com a quantidade de cada tamanho. Depois é só tocar no tamanho para lançar a venda.</p>
          </div>
        ) : (
          visiveis.map((e) => (
            <article key={e.id} style={S.card}>
              <div style={S.cardHead}>
                <div style={{ minWidth: 0 }}>
                  <div style={S.cliNome}>{e.nome}</div>
                  <div style={S.cliSub}>
                    {e.codigo ? `código ${e.codigo} · ` : ''}
                    {e.vendido} de {e.total} {e.total === 1 ? 'vendida' : 'vendidas'}
                  </div>
                </div>
                <div style={{ textAlign: 'right', flexShrink: 0 }}>
                  <div style={S.cliTotal}>{brl(e.valor)}</div>
                </div>
              </div>
              <div style={st.barra} aria-hidden="true">
                <div style={{ width: `${e.total ? Math.min(100, (e.vendido / e.total) * 100) : 0}%`, height: '100%', background: t.rose }} />
              </div>
              <div style={st.tamRow}>
                {e.linha.map((x) => (
                  <button
                    key={x.tam}
                    disabled={x.resta <= 0}
                    style={{ ...st.chip, ...(x.resta <= 0 ? st.chipVazio : {}) }}
                    onClick={() => setVender({ estampa: e, tamanho: x.tam })}
                    aria-label={`${e.nome} ${x.tam}: ${x.resta} de ${x.total}`}
                  >
                    <span style={st.chipTam}>{x.tam}</span>
                    <span style={{ ...st.chipNum, ...(x.resta <= 0 ? { color: t.inkFaint } : {}) }}>{x.resta}</span>
                    <span style={st.chipDe}>de {x.total}</span>
                  </button>
                ))}
              </div>
              <button style={S.cardExport} onClick={() => setEditar({ estampa: e })}>
                Editar estampa
              </button>
            </article>
          ))
        )}
        {esgotadas > 0 && (
          <button style={{ ...S.ctaGhost, marginTop: 8 }} onClick={() => setVerEsgotadas(!verEsgotadas)}>
            {verEsgotadas ? 'Esconder as esgotadas' : `Ver ${esgotadas} ${esgotadas === 1 ? 'estampa esgotada' : 'estampas esgotadas'}`}
          </button>
        )}
        <div style={{ height: 96 }} />
      </main>

      <div class="painel-doca" style={S.dock}>
        <button style={S.cta} onClick={() => setEditar({})}>
          Cadastrar estampa
        </button>
      </div>

      {editar && (
        <SheetEstampa
          estampa={editar.estampa}
          onClose={() => setEditar(null)}
          onSave={async (e) => {
            const ok = await onSalvar(e);
            if (ok !== false) {
              onFlash(e.id ? 'Estampa atualizada' : 'Estampa cadastrada');
              setEditar(null);
            }
          }}
          onExcluir={async (e) => {
            await onExcluir(e);
            setEditar(null);
          }}
        />
      )}
      {vender && (
        <SheetVenderEstampa
          estampa={vender.estampa}
          tamanho={vender.tamanho}
          clientes={clientes}
          onClose={() => setVender(null)}
          onVender={async (nome, clienteId) => {
            await onVender(vender.estampa, vender.tamanho, nome, clienteId);
            setVender(null);
          }}
        />
      )}
    </>
  );
}

/** Tocou no tamanho: digita quem levou e lança. Enter lança para a primeira sugestão (ou cliente nova). */
function SheetVenderEstampa({ estampa, tamanho, clientes, onClose, onVender }) {
  const [nome, setNome] = useState('');
  const [enviando, setEnviando] = useState(false);
  const campo = useRef(null);
  useEffect(() => {
    const id = setTimeout(() => campo.current && campo.current.focus(), 120);
    return () => clearTimeout(id);
  }, []);
  const q = norm(nome);
  const sugestoes = useMemo(() => (q ? clientes.filter((c) => norm(c.nome).includes(q)).slice(0, 6) : []), [q, clientes]);
  const exata = clientes.find((c) => norm(c.nome) === q);
  const lancar = async (n, id) => {
    if (enviando || !n.trim()) return;
    setEnviando(true);
    await onVender(n.trim(), id || null);
  };

  return (
    <div class="painel-fundo-folha" style={S.overlay} onClick={onClose}>
      <div class="painel-folha" style={S.sheet} onClick={(e) => e.stopPropagation()} role="dialog" aria-label={`Vender ${estampa.nome} ${tamanho}`}>
        <div style={S.sheetHead}>
          <span style={S.sheetTitle}>
            {estampa.nome} · {tamanho}
          </span>
          <button style={S.linkBtn} onClick={onClose}>
            Fechar
          </button>
        </div>
        <div style={{ padding: '4px 20px 20px', overflowY: 'auto' }}>
          <div style={st.valor}>
            {brl(estampa.valor)}
            {estampa.codigo ? <span style={st.cod}>código {estampa.codigo}</span> : null}
          </div>
          <label style={{ ...S.label, marginTop: 14 }} htmlFor="farm-quem">
            Quem levou
          </label>
          <input
            id="farm-quem"
            ref={campo}
            style={S.input}
            value={nome}
            autoComplete="off"
            placeholder="Comece a digitar o nome"
            onChange={(e) => setNome(e.target.value)}
            onKeyDown={(e) => {
              if (e.key !== 'Enter' || !nome.trim()) return;
              const alvo = exata || (sugestoes.length === 1 ? sugestoes[0] : null);
              lancar(alvo ? alvo.nome : nome, alvo ? alvo.id : null);
            }}
          />
          {sugestoes.length > 0 && (
            <div style={S.sugBox}>
              {sugestoes.map((c) => (
                <button key={c.id} style={S.sugItem} onClick={() => lancar(c.nome, c.id)}>
                  <span>{c.nome}</span>
                  <span style={{ color: t.inkFaint, fontSize: 13 }}>lançar</span>
                </button>
              ))}
            </div>
          )}
          {nome.trim() && !exata && (
            <button style={{ ...S.cta, marginTop: 14, opacity: enviando ? 0.6 : 1 }} disabled={enviando} onClick={() => lancar(nome, null)}>
              Lançar para {nome.trim()} (cliente nova)
            </button>
          )}
          {exata && (
            <button style={{ ...S.cta, marginTop: 14, opacity: enviando ? 0.6 : 1 }} disabled={enviando} onClick={() => lancar(exata.nome, exata.id)}>
              Lançar para {exata.nome}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function SheetEstampa({ estampa, onClose, onSave, onExcluir }) {
  const editando = !!(estampa && estampa.id);
  const [nome, setNome] = useState(editando ? estampa.nome : '');
  const [codigo, setCodigo] = useState(editando ? estampa.codigo || '' : '');
  const [valor, setValor] = useState(editando ? String(estampa.valor).replace('.', ',') : '');
  const [qtd, setQtd] = useState(() => Object.fromEntries(TAMANHOS.map((x) => [x, editando && estampa.qtd && estampa.qtd[x] ? String(estampa.qtd[x]) : ''])));
  const [erro, setErro] = useState('');
  const [salvando, setSalvando] = useState(false);
  const [confirmar, setConfirmar] = useState(false);

  const salvar = async () => {
    if (!nome.trim()) return setErro('Falta o nome da estampa.');
    if (parseMoney(valor) <= 0) return setErro('Falta o valor da estampa.');
    const q = {};
    for (const x of TAMANHOS) {
      const n = qtd[x] === '' ? 0 : Number(qtd[x]);
      if (!Number.isInteger(n) || n < 0 || n > 9999) return setErro(`Quantidade do ${x} inválida.`);
      if (n > 0) q[x] = n;
    }
    if (!Object.keys(q).length && !editando) return setErro('Coloque a quantidade de pelo menos um tamanho.');
    setSalvando(true);
    await onSave({ id: editando ? estampa.id : undefined, nome: nome.trim(), codigo: codigo.trim(), valor: parseMoney(valor), qtd: q, criadaEm: editando ? estampa.criadaEm : undefined });
    setSalvando(false);
  };

  return (
    <div class="painel-fundo-folha" style={S.overlay} onClick={onClose}>
      <div class="painel-folha" style={S.sheet} onClick={(e) => e.stopPropagation()} role="dialog" aria-label={editando ? 'Editar estampa' : 'Cadastrar estampa'}>
        <div style={S.sheetHead}>
          <span style={S.sheetTitle}>{editando ? 'Editar estampa' : 'Cadastrar estampa'}</span>
          <button style={S.linkBtn} onClick={onClose}>
            Fechar
          </button>
        </div>
        <div style={{ padding: '4px 20px 24px', overflowY: 'auto' }}>
          <label style={S.label} htmlFor="est-nome">Nome da estampa</label>
          <input id="est-nome" style={S.input} value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Ex.: Caixa d'água" />
          <div style={{ display: 'flex', gap: 10 }}>
            <div style={{ flex: 1 }}>
              <label style={S.label} htmlFor="est-cod">Código (opcional)</label>
              <input id="est-cod" style={S.input} value={codigo} onChange={(e) => setCodigo(e.target.value)} placeholder="Ex.: 120" />
            </div>
            <div style={{ flex: 1 }}>
              <label style={S.label} htmlFor="est-valor">Valor (R$)</label>
              <input id="est-valor" style={S.input} inputMode="decimal" value={valor} onChange={(e) => setValor(e.target.value)} placeholder="0,00" />
            </div>
          </div>
          <label style={S.label}>Quantidade de cada tamanho</label>
          <div style={st.grade}>
            {TAMANHOS.map((x) => (
              <div key={x} style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: t.inkSoft, marginBottom: 4 }}>{x}</div>
                <input
                  style={st.qtdIn}
                  inputMode="numeric"
                  aria-label={`Quantidade ${x}`}
                  value={qtd[x]}
                  onChange={(e) => setQtd({ ...qtd, [x]: e.target.value.replace(/\D/g, '').slice(0, 4) })}
                  placeholder="0"
                />
              </div>
            ))}
          </div>
          {editando && estampa.vendido > 0 && (
            <p style={{ ...S.notaPequena, marginTop: 10 }}>
              Já {estampa.vendido === 1 ? 'saiu 1 peça' : `saíram ${estampa.vendido} peças`}. A quantidade é o total que você tinha; o que resta é calculado sozinho.
            </p>
          )}
          {erro && <p style={S.erro}>{erro}</p>}
          <button style={{ ...S.cta, marginTop: 16, opacity: salvando ? 0.6 : 1 }} disabled={salvando} onClick={salvar}>
            {editando ? 'Salvar alterações' : 'Cadastrar estampa'}
          </button>
          {editando &&
            (estampa.vendido > 0 ? (
              <p style={{ ...S.notaPequena, marginTop: 12 }}>
                Essa estampa já tem {estampa.vendido} {estampa.vendido === 1 ? 'venda' : 'vendas'}. Para tirar da lista, zere as quantidades em vez de apagar (assim o histórico fica certo).
              </p>
            ) : confirmar ? (
              <button style={{ ...S.ctaGhost, color: t.rose, borderColor: t.rose }} onClick={() => onExcluir(estampa)}>
                Toque de novo para apagar
              </button>
            ) : (
              <button style={S.ctaGhost} onClick={() => setConfirmar(true)}>
                Apagar estampa
              </button>
            ))}
        </div>
      </div>
    </div>
  );
}

export { Farm };
