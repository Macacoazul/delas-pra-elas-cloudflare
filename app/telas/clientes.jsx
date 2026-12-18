/* A aba Clientes: lista, busca, cadastro, edição e junção de cadastros duplicados. */
import React, { useState, useMemo, useEffect } from 'react';
import { t, S, display } from '../estilos.js';
import { norm, brl, dateLabel, dataCurta } from '../util.js';

/* ── clientes ───────────────────────────────────────────── */
function Clientes({ data, dia, onSave, onFlash, onExport, onExportTudo, onMesclar, onEditarMensagem, perfis }) {
  const [busca, setBusca] = useState('');
  const [escopo, setEscopo] = useState('dia');

  // Planilha de clientes enviada para o servidor: a dona, ao abrir esta aba, termina de importar o que faltar
  // (cada chamada importa um pedaço; os dados pessoais entram cifrados e a linha crua é apagada).
  useEffect(() => {
    if (!perfis) return undefined;
    let ativo = true;
    (async () => {
      let total = 0;
      for (let i = 0; i < 4 && ativo; i += 1) {
        let r;
        try {
          r = await perfis.importarPendentes();
        } catch {
          return;
        }
        total += r.importadas + r.atualizadas;
        if (!r.restantes) break;
      }
      if (ativo && total > 0) onFlash(`${total} ${total === 1 ? 'cliente importada' : 'clientes importadas'} da planilha`);
    })();
    return () => {
      ativo = false;
    };
  }, [perfis]); // só quando a aba abre (onFlash muda a cada render)
  const [form, setForm] = useState(null);
  const [duplicadas, setDuplicadas] = useState(null); // null | 'carregando' | [{a,b,motivos}]

  const verDuplicadas = async () => {
    setDuplicadas('carregando');
    try {
      setDuplicadas(await perfis.duplicadas());
    } catch (e) {
      onFlash(e.message || 'Não consegui procurar agora.');
      setDuplicadas(null);
    }
  };

  const vazio = { total: 0, pecas: 0, totalDia: 0, pecasDia: 0, pendenteDia: 0, ultima: '', fila: 0 };

  const enriquecidas = useMemo(() => {
    const st = {};
    const pega = (id) => {
      if (!st[id]) st[id] = { ...vazio };
      return st[id];
    };
    data.vendas.forEach((v) => {
      const s = pega(v.clienteId);
      s.total += v.valor;
      s.pecas += 1;
      if (v.data > s.ultima) s.ultima = v.data;
      if (v.data === dia) {
        s.totalDia += v.valor;
        s.pecasDia += 1;
        if (!v.pago) s.pendenteDia += v.valor;
      }
      (v.fila || []).forEach((f) => {
        if (f.clienteId) pega(f.clienteId).fila += 1;
      });
    });
    const q = norm(busca);
    const qDigitos = busca.replace(/\D/g, '');
    const qInsta = busca.trim().replace(/^@/, '').toLowerCase();
    return data.clientes
      .map((c) => ({ ...c, ...(st[c.id] || vazio) }))
      .filter((c) => !q || norm(c.nome).includes(q) || (qDigitos.length >= 4 && String(c.whatsapp || '').replace(/\D/g, '').includes(qDigitos)) || (qInsta.length >= 3 && String(c.instagram || '').toLowerCase().includes(qInsta)))
      .filter((c) => (escopo === 'dia' ? c.pecasDia > 0 : true))
      .sort((a, b) =>
        escopo === 'dia' ? b.totalDia - a.totalDia : b.total - a.total || b.fila - a.fila
      );
  }, [data, busca, escopo, dia]);

  const ehNova = (c) => !c.preExistente && c.primeiraCompra === dia;

  const legenda = (c) => {
    if (escopo === 'dia') return `${c.pecasDia} ${c.pecasDia === 1 ? 'peça' : 'peças'} nesse dia`;
    if (c.pecas > 0) return `${c.pecas} ${c.pecas === 1 ? 'peça' : 'peças'} no total`;
    if (c.fila > 0) return `esperando ${c.fila} ${c.fila === 1 ? 'peça' : 'peças'} na fila`;
    if (c.preExistente) return 'cliente antiga, sem compras no app';
    return 'sem compras ainda';
  };

  const somaDia = enriquecidas.reduce((s, c) => s + c.totalDia, 0);

  return (
    <>
      <div style={{ padding: '14px 20px 0' }}>
        <div style={S.segmento}>
          <button
            style={{ ...S.segBtn, ...(escopo === 'dia' ? S.segOnEscopo : {}) }}
            onClick={() => setEscopo('dia')}
          >
            Do dia
          </button>
          <button
            style={{ ...S.segBtn, ...(escopo === 'sempre' ? S.segOnEscopo : {}) }}
            onClick={() => setEscopo('sempre')}
          >
            Todas
          </button>
        </div>

        <div style={S.escopoInfo}>
          {escopo === 'dia'
            ? `${dateLabel(dia)} · ${brl(somaDia)}`
            : `${data.clientes.length} ${data.clientes.length === 1 ? 'cliente cadastrada' : 'clientes cadastradas'}`}
        </div>

        {perfis && onMesclar && (
          <button style={{ ...S.linkBtn, color: t.rose, padding: '0 0 10px' }} onClick={verDuplicadas}>
            {duplicadas === 'carregando' ? 'Procurando cadastros repetidos…' : 'Procurar cadastros repetidos'}
          </button>
        )}
        <input
          style={S.input}
          value={busca}
          placeholder="Buscar por nome, WhatsApp ou @instagram"
          aria-label="Buscar cliente"
          onChange={(e) => setBusca(e.target.value)}
        />
      </div>

      {Array.isArray(duplicadas) && (
        <div class="painel-fundo-folha" style={S.overlay} onClick={() => setDuplicadas(null)}>
          <div class="painel-folha" style={S.sheet} onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Cadastros repetidos">
            <div style={S.sheetHead}>
              <span style={S.sheetTitle}>Cadastros repetidos</span>
              <button style={S.linkBtn} onClick={() => setDuplicadas(null)}>
                Fechar
              </button>
            </div>
            <div style={{ padding: '4px 20px 24px', overflowY: 'auto' }}>
              {duplicadas.length === 0 ? (
                <p style={{ fontSize: 15, color: t.inkSoft }}>Nenhum cadastro parecido com outro. Tudo certo.</p>
              ) : (
                <>
                  <p style={{ fontSize: 14, color: t.inkSoft, lineHeight: 1.5, marginTop: 4 }}>
                    Confira se é a mesma pessoa e escolha qual cadastro fica. Do outro passam as compras, os fretes, o e-mail, o CPF, o endereço e a senha. Não dá para desfazer.
                  </p>
                  {duplicadas.map((p) => (
                    <div key={`${p.a.id}|${p.b.id}`} style={{ ...S.histBox, textAlign: 'left', marginTop: 12 }}>
                      <div style={{ fontSize: 12.5, color: t.amber, marginBottom: 6 }}>{[...new Set(p.motivos)].join(', ')}</div>
                      {[p.a, p.b].map((x) => (
                        <div key={x.id} style={{ fontSize: 14.5, color: t.ink, padding: '3px 0' }}>
                          <strong style={{ fontWeight: 500 }}>{x.nome}</strong>
                          <span style={{ color: t.inkSoft }}>{[x.whatsapp, x.instagram && `@${x.instagram}`].filter(Boolean).map((v) => ` · ${v}`).join('')}</span>
                        </div>
                      ))}
                      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 10 }}>
                        {[
                          [p.b, p.a],
                          [p.a, p.b],
                        ].map(([de, para]) => (
                          <button
                            key={para.id}
                            style={{ ...S.ctaGhost, width: 'auto', marginTop: 0, padding: '9px 12px', fontSize: 14 }}
                            onClick={async () => {
                              if (!window.confirm(`Juntar ${de.nome} em ${para.nome}? Não dá para desfazer.`)) return;
                              await onMesclar(de.id, para.id);
                              verDuplicadas();
                            }}
                          >
                            Ficar com {para.nome}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </>
              )}
            </div>
          </div>
        </div>
      )}

      <main style={{ ...S.list, paddingTop: 14 }}>
        {enriquecidas.length === 0 ? (
          <div style={S.empty}>
            <p style={S.emptyTitle}>
              {busca
                ? 'Nenhuma cliente com esse nome.'
                : escopo === 'dia'
                ? 'Ninguém comprou nesse dia.'
                : 'Nenhuma cliente cadastrada ainda.'}
            </p>
            <p style={S.emptyTxt}>
              {escopo === 'dia'
                ? 'Troque o dia pelo calendário ou veja todas as clientes.'
                : 'Cadastre aqui quem já comprava com você antes do app, para ela não entrar como nova.'}
            </p>
          </div>
        ) : (
          enriquecidas.map((c) => (
            <button key={c.id} style={S.cliRow} onClick={() => setForm(c)}>
              <div style={{ minWidth: 0, textAlign: 'left' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 7, minWidth: 0 }}>
                  <span style={S.cliNome}>{c.nome}</span>
                  {escopo === 'dia' && (
                    <span style={{ ...(ehNova(c) ? S.badgeNova : S.badgeAntiga), marginTop: 0 }}>
                      {ehNova(c) ? 'nova' : 'antiga'}
                    </span>
                  )}
                </div>
                <div style={S.cliSub}>{legenda(c)}</div>
              </div>
              <div style={{ textAlign: 'right', flexShrink: 0 }}>
                <div style={S.cliTotal}>{brl(escopo === 'dia' ? c.totalDia : c.total)}</div>
                {escopo === 'dia' ? (
                  <div style={S.cliSub}>{brl(c.total)} no total</div>
                ) : c.whatsapp || c.instagram ? (
                  <div style={S.cliSub}>{[c.instagram && `@${c.instagram}`, c.whatsapp].filter(Boolean).join(' · ')}</div>
                ) : null}
              </div>
            </button>
          ))
        )}

        {escopo === 'sempre' && (
          <button style={{ ...S.ctaGhost, marginTop: 18 }} onClick={onExportTudo}>
            Exportar histórico completo
          </button>
        )}
        <button
          style={{ ...S.ctaGhost, marginTop: escopo === 'sempre' ? 10 : 18 }}
          onClick={onEditarMensagem}
        >
          Mensagem do WhatsApp
        </button>
        <button style={{ ...S.ctaGhost, marginTop: 10 }} onClick={onExport}>
          Baixar backup dos dados
        </button>
        <div style={{ height: 96 }} />
      </main>

      <div class="painel-doca" style={S.dock}>
        <button
          style={S.cta}
          onClick={() => setForm({ nome: '', whatsapp: '', preExistente: true })}
        >
          Cadastrar cliente
        </button>
      </div>

      {form && (
        <FormCliente
          c={form}
          clientes={data.clientes}
          perfis={perfis}
          onFlash={onFlash}
          onMesclar={onMesclar}
          onClose={() => setForm(null)}
          onSave={async (x) => {
            const id = await onSave(x);
            if (x.id) {
              onFlash('Cliente atualizada');
              setForm(null);
            } else {
              // cadastrou: a janela continua aberta para já preencher e-mail, CPF e endereço
              onFlash('Cliente cadastrada. Agora, se quiser, os dados de entrega.');
              setForm({ ...x, id, recemCriada: true });
            }
          }}
          onApagado={() => {
            onFlash('Cliente apagada');
            setForm(null);
          }}
        />
      )}
    </>
  );
}

function FormCliente({ c, clientes, perfis, onFlash, onClose, onSave, onMesclar, onApagado }) {
  const [apagando, setApagando] = useState('nao'); // nao | confirmando | ocupado
  const [erroApagar, setErroApagar] = useState('');
  const apagar = async () => {
    setApagando('ocupado');
    setErroApagar('');
    try {
      await perfis.apagar(c.id);
      onApagado();
    } catch (e) {
      setErroApagar(e.message || 'Não consegui apagar.');
      setApagando('nao');
    }
  };
  const [nome, setNome] = useState(c.nome || '');
  const [wpp, setWpp] = useState(c.whatsapp || '');
  const [insta, setInsta] = useState(c.instagram || '');
  const [pre, setPre] = useState(c.preExistente !== false);
  const [mesclando, setMesclando] = useState(false);
  const [buscaM, setBuscaM] = useState('');
  const [alvo, setAlvo] = useState(null);
  const editando = !!c.id;

  const candidatas = useMemo(() => {
    if (!clientes) return [];
    const q = norm(buscaM);
    return clientes
      .filter((x) => x.id !== c.id && (!q || norm(x.nome).includes(q)))
      .slice(0, 6);
  }, [clientes, buscaM, c.id]);

  if (mesclando) {
    return (
      <div class="painel-fundo-folha" style={S.overlay} onClick={onClose}>
        <div class="painel-folha" style={S.sheet} onClick={(e) => e.stopPropagation()}>
          <div style={S.sheetHead}>
            <span style={S.sheetTitle}>Juntar cadastros</span>
            <button style={S.linkBtn} onClick={() => setMesclando(false)}>
              Voltar
            </button>
          </div>
          <div style={{ padding: '4px 20px 20px', overflowY: 'auto' }}>
            {alvo ? (
              <>
                <p style={{ fontSize: 15, color: t.ink, lineHeight: 1.55, margin: '4px 0 0' }}>
                  Tudo que está em <strong>{c.nome}</strong> passa para{' '}
                  <strong>{alvo.nome}</strong>: as compras, o histórico e as filas.
                </p>
                <p style={{ fontSize: 14, color: t.inkSoft, lineHeight: 1.5, marginTop: 12 }}>
                  O cadastro <strong>{c.nome}</strong> deixa de existir. O nome que fica é{' '}
                  <strong>{alvo.nome}</strong>. Nenhuma venda é perdida, e isso não tem como
                  desfazer.
                </p>
                <button
                  style={{ ...S.cta, marginTop: 20 }}
                  onClick={() => {
                    onMesclar(c.id, alvo.id);
                    onClose();
                  }}
                >
                  Juntar em {alvo.nome}
                </button>
                <button style={S.ctaGhost} onClick={() => setAlvo(null)}>
                  Escolher outra
                </button>
              </>
            ) : (
              <>
                <p style={{ fontSize: 14, color: t.inkSoft, lineHeight: 1.5, margin: '4px 0 12px' }}>
                  Qual cadastro é a mesma pessoa que {c.nome}?
                </p>
                <input
                  style={S.input}
                  value={buscaM}
                  placeholder="Buscar cliente"
                  onChange={(e) => setBuscaM(e.target.value)}
                />
                <div style={{ marginTop: 10 }}>
                  {candidatas.map((x) => (
                    <button key={x.id} style={S.cliRow} onClick={() => setAlvo(x)}>
                      <span style={S.cliNome}>{x.nome}</span>
                      <span style={S.cliSub}>{x.whatsapp || ''}</span>
                    </button>
                  ))}
                  {candidatas.length === 0 && (
                    <p style={{ fontSize: 14, color: t.inkSoft, padding: '10px 2px' }}>
                      Nenhuma outra cliente com esse nome.
                    </p>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div class="painel-fundo-folha" style={S.overlay} onClick={onClose}>
      <div class="painel-folha" style={S.sheet} onClick={(e) => e.stopPropagation()}>
        <div style={S.sheetHead}>
          <span style={S.sheetTitle}>{editando ? 'Editar cliente' : 'Cadastrar cliente'}</span>
          <button style={S.linkBtn} onClick={onClose}>
            Fechar
          </button>
        </div>
        <div style={{ padding: '4px 20px 20px', overflowY: 'auto' }}>
          {editando && (c.pecas > 0 || c.fila > 0) && (
            <div style={S.histBox}>
              <div style={{ fontFamily: display, fontWeight: 600, fontSize: 30, color: t.ink }}>{brl(c.total)}</div>
              <div style={{ fontSize: 13, color: t.inkSoft, marginTop: 4, lineHeight: 1.5 }}>
                {c.pecas} {c.pecas === 1 ? 'peça' : 'peças'} desde sempre
                {c.ultima ? ` · última em ${dataCurta(c.ultima)}` : ''}
                {c.fila > 0 ? ` · ${c.fila} na fila` : ''}
              </div>
            </div>
          )}

          <label style={S.label}>Nome</label>
          <input style={S.input} value={nome} onChange={(e) => setNome(e.target.value)} />

          <label style={{ ...S.label, marginTop: 16 }}>WhatsApp</label>
          <input
            style={S.input}
            value={wpp}
            inputMode="tel"
            placeholder="(55) 99999-9999"
            onChange={(e) => setWpp(e.target.value)}
          />
          <p style={{ fontSize: 13, color: t.inkSoft, margin: '7px 2px 0', lineHeight: 1.45 }}>
            Com o número salvo, a lista dela vai direto pra conversa dela.
          </p>

          <label style={{ ...S.label, marginTop: 16 }}>Instagram</label>
          <input style={S.input} value={insta} autoCapitalize="none" placeholder="@usuario" onChange={(e) => setInsta(e.target.value)} />

          <button style={S.checkRow} onClick={() => setPre(!pre)}>
            <span style={{ ...S.checkBox, ...(pre ? S.checkOn : {}) }}>{pre ? '✓' : ''}</span>
            <span style={{ textAlign: 'left' }}>
              Já era minha cliente antes do app
              <span style={S.checkHelp}>Marcada assim, ela nunca entra na contagem de novas.</span>
            </span>
          </button>

          <button
            style={{ ...S.cta, marginTop: 20 }}
            onClick={() =>
              nome.trim() &&
              onSave({ ...c, nome: nome.trim(), whatsapp: wpp.trim(), instagram: insta.trim().replace(/^@/, ''), preExistente: pre })
            }
          >
            {editando ? 'Salvar alterações' : 'Cadastrar'}
          </button>

          {editando && perfis && <DadosDeEntrega key={c.id} clienteId={c.id} perfis={perfis} onFlash={onFlash} abrirJa={!!c.recemCriada} />}

          {editando && onMesclar && (
            <button style={S.ctaGhost} onClick={() => setMesclando(true)}>
              Essa cliente está duplicada
            </button>
          )}

          {editando && perfis && !c.pecas && (
            apagando === 'nao' ? (
              <button style={{ ...S.ctaGhost, color: t.red }} onClick={() => setApagando('confirmando')}>
                Apagar cliente
              </button>
            ) : (
              <div style={{ ...S.histBox, marginTop: 12, textAlign: 'left' }}>
                <p style={{ margin: 0, fontSize: 14, color: t.ink, lineHeight: 1.5 }}>
                  Apagar <strong>{c.nome}</strong> de vez? Some o cadastro, os dados de entrega e o acesso dela à área da cliente.
                </p>
                <button style={{ ...S.cta, background: t.red, marginTop: 12 }} disabled={apagando === 'ocupado'} onClick={apagar}>
                  {apagando === 'ocupado' ? 'Apagando…' : 'Sim, apagar'}
                </button>
                <button style={S.ctaGhost} onClick={() => setApagando('nao')}>
                  Não apagar
                </button>
              </div>
            )
          )}
          {erroApagar && <p style={S.erro}>{erroApagar}</p>}
        </div>
      </div>
    </div>
  );
}

/** E-mail (login da área da cliente), CPF e endereço. Só abre quando a dona pede; o servidor guarda cifrado. */
function DadosDeEntrega({ clienteId, perfis, onFlash, abrirJa }) {
  const [p, setP] = useState(null);
  const [estado, setEstado] = useState('fechado'); // fechado | carregando | aberto | salvando
  const [erro, setErro] = useState('');

  const abrir = async () => {
    setEstado('carregando');
    setErro('');
    try {
      setP(await perfis.ler(clienteId));
      setEstado('aberto');
    } catch (e) {
      setErro(e.message || 'Não consegui abrir os dados.');
      setEstado('fechado');
    }
  };
  // abre sozinho: os dados da planilha já aparecem preenchidos ao abrir a cliente
  useEffect(() => {
    abrir();
  }, [clienteId]);
  useEffect(() => {
    if (abrirJa) abrir();
  }, []);
  const mudar = (campo, v) => setP({ ...p, [campo]: v });
  const mudarEnd = (campo, v) => setP({ ...p, endereco: { ...p.endereco, [campo]: v } });
  const salvar = async () => {
    setEstado('salvando');
    setErro('');
    try {
      const { temSenha, ...dados } = p;
      setP({ ...(await perfis.salvar(clienteId, dados)), temSenha });
      onFlash('Dados de entrega salvos');
      setEstado('aberto');
    } catch (e) {
      setErro(e.message || 'Não consegui salvar.');
      setEstado('aberto');
    }
  };

  const zerar = async () => {
    if (!window.confirm('Zerar a senha? Ela vai entrar de novo pelo “Primeiro acesso”, confirmando com o CPF.')) return;
    try {
      await perfis.zerarSenha(clienteId);
      setP({ ...p, temSenha: false });
      onFlash('Senha zerada');
    } catch (e) {
      setErro(e.message || 'Não consegui zerar a senha.');
    }
  };

  if (estado === 'fechado' || estado === 'carregando') {
    return (
      <>
        <button style={{ ...S.ctaGhost, marginTop: 14 }} disabled={estado === 'carregando'} onClick={abrir}>
          {estado === 'carregando' ? 'Abrindo…' : 'E-mail, CPF e endereço'}
        </button>
        {erro && <p style={S.erro}>{erro}</p>}
      </>
    );
  }
  const e = p.endereco || {};
  const campo = (rotulo, valor, onChange, extra = {}) => (
    <>
      <label style={{ ...S.label, marginTop: 12 }}>{rotulo}</label>
      <input style={S.input} value={valor || ''} onChange={(ev) => onChange(ev.target.value)} {...extra} />
    </>
  );
  return (
    <div style={{ ...S.histBox, marginTop: 16, textAlign: 'left' }}>
      <div style={{ fontSize: 13, color: t.inkSoft, lineHeight: 1.5 }}>Dados de entrega · guardados cifrados.</div>
      <div style={{ fontSize: 13.5, color: t.ink, lineHeight: 1.5, marginTop: 10, padding: '10px 12px', background: t.surface, border: `1px solid ${t.line}`, borderRadius: 10 }}>
        <strong style={{ fontWeight: 500 }}>Área da cliente: </strong>
        {p.temSenha ? 'ela já criou a senha e entra com e-mail, WhatsApp ou Instagram.' : p.cpf ? 'ainda não entrou. No “Primeiro acesso” ela confirma com o CPF e cria a senha.' : 'sem CPF aqui, ela não consegue fazer o primeiro acesso: preencha o CPF ou ela entra com o Google.'}
        {p.temSenha && (
          <button style={{ ...S.linkBtn, display: 'block', padding: '6px 0 0', color: t.rose }} onClick={zerar}>
            Ela esqueceu a senha: zerar
          </button>
        )}
      </div>
      {campo('E-mail', p.email, (v) => mudar('email', v), { type: 'email', autoCapitalize: 'none', inputMode: 'email' })}
      {campo('CPF', p.cpf, (v) => mudar('cpf', v), { inputMode: 'numeric' })}
      {campo('CEP', e.cep, (v) => mudarEnd('cep', v), { inputMode: 'numeric' })}
      {campo('Rua', e.rua, (v) => mudarEnd('rua', v))}
      <div style={{ display: 'flex', gap: 10 }}>
        <div style={{ flex: 1 }}>{campo('Número', e.numero, (v) => mudarEnd('numero', v))}</div>
        <div style={{ flex: 2 }}>{campo('Complemento', e.complemento, (v) => mudarEnd('complemento', v))}</div>
      </div>
      {campo('Bairro', e.bairro, (v) => mudarEnd('bairro', v))}
      <div style={{ display: 'flex', gap: 10 }}>
        <div style={{ flex: 3 }}>{campo('Cidade', e.cidade, (v) => mudarEnd('cidade', v))}</div>
        <div style={{ flex: 1 }}>{campo('UF', e.uf, (v) => mudarEnd('uf', v.toUpperCase().slice(0, 2)))}</div>
      </div>
      {erro && <p style={S.erro}>{erro}</p>}
      <button style={{ ...S.ctaSecundario, marginTop: 14 }} disabled={estado === 'salvando'} onClick={salvar}>
        {estado === 'salvando' ? 'Salvando…' : 'Salvar dados de entrega'}
      </button>
    </div>
  );
}

export { Clientes };
