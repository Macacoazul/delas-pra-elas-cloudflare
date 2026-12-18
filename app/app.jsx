/**
 * Delas pra Elas — o app da live.
 *
 * Lançar peças, ver o dia, o calendário e as clientes; mandar a lista de cada cliente pelo WhatsApp.
 * Os dados ficam no servidor (veja api.js); aqui ficam só as telas e as ações.
 */
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { criarCliente, novoId } from './api.js';
import { criarArmazem } from './armazem.js';
import { t, S, sans, carregarFontes } from './estilos.js';
import { norm, todayKey, shiftKey, dateLabel, parseMoney, CONFIG_PADRAO, calcResumo, dataCurta, arquivoNome, csvVendas } from './util.js';
import { agruparPorCliente, mensagemDaLive, comprasDaCliente, mensagemHistorico, relatorioDoDia, relatorioGeral } from './mensagens.js';
import { planilhaDoDia } from './planilha.js';
import { Barreira } from './telas/erro.jsx';
import { Entrada } from './telas/entrada.jsx';
import { Resumo, GrupoCliente } from './telas/resumo.jsx';
import { SheetVenda } from './telas/venda.jsx';
import { Clientes } from './telas/clientes.jsx';
import { Calendario } from './telas/calendario.jsx';
import { SheetMensagem, SheetExport, SheetBackup } from './telas/exportar.jsx';
import { SheetEncerrar } from './telas/encerrar.jsx';
import { Farm } from './telas/farm.jsx';
import { SheetBrinde } from './telas/brinde.jsx';
import { SheetConta, SheetTrocarSenha, SheetEquipe, SheetRestaurar } from './telas/conta.jsx';
import { Moldura } from './moldura.jsx';
import { AvisoDeLive } from './telas/aviso-live.jsx';

/* A aba aberta fica no endereço (#live, #farm…): o menu da tela de Fretes leva direto para ela. */
const ABA_DO_ENDERECO = { '#live': 'hoje', '#farm': 'farm', '#calendario': 'calendario', '#clientes': 'clientes' };
const ENDERECO_DA_ABA = { hoje: '#live', farm: '#farm', calendario: '#calendario', clientes: '#clientes' };
const TITULO_DA_ABA = { hoje: 'Live', farm: 'Farm', calendario: 'Calendário', clientes: 'Clientes' };

/* ── avisos de conexão ──────────────────────────────────── */
const alteracoes = (n) => `${n} ${n === 1 ? 'alteração guardada' : 'alterações guardadas'}`;

function FaixaDeConexao({ conexao, pendentes }) {
  if (conexao === 'ok' && !pendentes) return null;
  let texto;
  if (conexao === 'sem-rede') {
    texto = pendentes
      ? `Sem internet. ${alteracoes(pendentes)} no celular; ${pendentes === 1 ? 'sobe sozinha' : 'sobem sozinhas'} quando a conexão voltar.`
      : 'Sem internet. O que você lançar fica guardado no celular e sobe sozinho quando a conexão voltar.';
  } else if (conexao === 'erro') {
    texto = `O servidor não respondeu agora. Tentando de novo. ${pendentes ? `${alteracoes(pendentes)} no celular.` : ''}`;
  } else {
    texto = `Enviando ${pendentes} ${pendentes === 1 ? 'alteração' : 'alterações'}…`;
  }
  return (
    <div style={{ ...S.faixa, ...(conexao === 'erro' ? S.faixaErro : {}) }} role="status">
      {texto}
    </div>
  );
}

function TelaSimples({ children }) {
  return (
    <div style={{ ...S.screen, alignItems: 'center', justifyContent: 'center', display: 'flex', padding: 24 }}>
      <div style={{ textAlign: 'center', fontFamily: sans, color: t.inkSoft, maxWidth: 340, lineHeight: 1.5 }}>{children}</div>
    </div>
  );
}

/* ── cliente de venda ───────────────────────────────────── */
/* Encontra a cliente pelo id, ou pelo nome já cadastrado.
   Se não existir, devolve uma ficha nova para ser gravada. */
function resolverCliente(clientes, clienteId, nome) {
  if (clienteId) return { id: clienteId, nova: null };
  const existente = clientes.find((c) => norm(c.nome) === norm(nome));
  if (existente) return { id: existente.id, nova: null };
  const id = novoId();
  return { id, nova: { id, nome: (nome || '').trim(), whatsapp: '', preExistente: false, criadaEm: todayKey() } };
}

/** A alteração que cria uma ficha de cliente nova. */
const gravarNova = ({ id, ...dados }) => ({ col: 'clientes', id, op: 'set', dados });

const DIA_VALIDO = /^\d{4}-\d{2}-\d{2}$/;

/** O estado do cliente (api.js) como o React gosta: a tela refaz sempre que ele muda. */
function useEstado(cliente) {
  const [estado, setEstado] = useState(cliente.estado());
  useEffect(() => {
    setEstado(cliente.estado());
    return cliente.assinar(setEstado);
  }, [cliente]);
  return estado;
}

/* ── app ────────────────────────────────────────────────── */
function App({ cliente }) {
  const estado = useEstado(cliente);
  const [tab, setTabBruta] = useState(() => ABA_DO_ENDERECO[location.hash] || 'hoje');
  const setTab = (t) => {
    setTabBruta(t);
    if (ENDERECO_DA_ABA[t] && location.hash !== ENDERECO_DA_ABA[t]) history.replaceState(null, '', ENDERECO_DA_ABA[t]);
  };
  const [dia, setDia] = useState(todayKey());
  const [sheet, setSheet] = useState(null); // null | {mode:'new'} | {mode:'edit', venda}
  const [backup, setBackup] = useState(null);
  const [exportar, setExportar] = useState(null);
  const [msg, setMsg] = useState(false);
  const [encerrar, setEncerrar] = useState(false);
  const [brinde, setBrinde] = useState(null); // { g, venda? }
  const [buscaLive, setBuscaLive] = useState('');
  // #conta no endereço (vindo do menu da tela de Fretes) já abre "Minha conta"
  const [conta, setConta] = useState(() => (location.hash === '#conta' ? 'menu' : null)); // null | 'menu' | 'senha' | 'equipe' | 'restaurar'
  const [toast, setToast] = useState('');
  const relogioDoAviso = useRef(null);

  const flash = (texto) => {
    setToast(texto);
    clearTimeout(relogioDoAviso.current);
    relogioDoAviso.current = setTimeout(() => setToast(''), Math.max(2200, Math.min(7000, texto.length * 70)));
  };

  /* Avisos do próprio cliente (por exemplo, uma alteração que o servidor recusou). */
  const numeroDoAviso = estado.aviso ? estado.aviso.n : 0;
  useEffect(() => {
    if (estado.aviso) flash(estado.aviso.texto);
  }, [numeroDoAviso]);

  /* Quem está mexendo no app confere o servidor com mais frequência. */
  useEffect(() => {
    const marcar = () => cliente.marcarAtividade();
    window.addEventListener('pointerdown', marcar, { passive: true });
    window.addEventListener('keydown', marcar);
    return () => {
      window.removeEventListener('pointerdown', marcar);
      window.removeEventListener('keydown', marcar);
    };
  }, [cliente]);

  const config = useMemo(() => ({ ...CONFIG_PADRAO, ...estado.config }), [estado.config]);

  /* A primeira compra de cada cliente é sempre calculada a partir das
     vendas, nunca guardada solta. Assim editar, excluir ou passar peça
     para a fila corrige a marcação nova/antiga sozinho. */
  const data = useMemo(() => {
    const primeira = {};
    estado.vendas.forEach((v) => {
      if (!primeira[v.clienteId] || v.data < primeira[v.clienteId]) primeira[v.clienteId] = v.data;
    });
    return {
      clientes: estado.clientes.map((c) => ({ ...c, primeiraCompra: primeira[c.id] || null })),
      vendas: estado.vendas,
      estampas: estado.estampas || [],
      config,
    };
  }, [estado.clientes, estado.vendas, estado.estampas, config]);

  const avisarErro = (e) => {
    console.error(e);
    flash('Não deu para salvar. Tente de novo.');
  };

  /** Registra as alterações: aparecem na tela na hora e sobem para o servidor assim que houver internet. */
  const gravar = async (ops) => {
    try {
      await cliente.gravar(ops);
      return true;
    } catch (e) {
      avisarErro(e);
      return false;
    }
  };

  /* derivados do dia */
  const vendasDoDia = useMemo(
    () => data.vendas.filter((v) => v.data === dia),
    [data.vendas, dia]
  );

  const clientePorId = useMemo(() => {
    const m = {};
    data.clientes.forEach((c) => (m[c.id] = c));
    return m;
  }, [data.clientes]);

  const resumo = useMemo(
    () => calcResumo(data.vendas, data.clientes, dia),
    [data.vendas, data.clientes, dia]
  );

  const grupos = useMemo(() => agruparPorCliente(vendasDoDia, clientePorId), [vendasDoDia, clientePorId]);
  const gruposVisiveis = useMemo(() => {
    const q = norm(buscaLive);
    return q ? grupos.filter((g) => g.cliente && norm(g.cliente.nome).includes(q)) : grupos;
  }, [grupos, buscaLive]);

  /* ações */
  const salvarVenda = async (form, vendaEditada) => {
    const novas = [];
    const lista = [...data.clientes];

    const r = resolverCliente(lista, form.clienteId, form.clienteNome);
    if (r.nova) {
      novas.push(r.nova);
      lista.push(r.nova);
    }

    // Cada pessoa da fila também vira uma cliente de verdade aqui.
    // Sem isso a fila guardaria só um nome solto, e transferir a peça
    // depois poderia criar uma segunda ficha para a mesma pessoa.
    const fila = (form.fila || []).map((f) => {
      const rf = resolverCliente(lista, f.clienteId, f.nome);
      if (rf.nova) {
        novas.push(rf.nova);
        lista.push(rf.nova);
      }
      const c = lista.find((x) => x.id === rf.id);
      return { nome: c ? c.nome : f.nome, clienteId: rf.id };
    });

    const id = vendaEditada ? vendaEditada.id : novoId();
    let temFoto = vendaEditada ? !!vendaEditada.temFoto : false;
    const ops = [];
    if (form.fotoMudou) {
      // A foto vai no mesmo pacote da venda: ou sobem as duas, ou nenhuma.
      if (form.foto) {
        ops.push({ col: 'fotos', id, op: 'set', dados: { imagem: form.foto } });
        temFoto = true;
      } else {
        ops.push({ col: 'fotos', id, op: 'apagar' });
        temFoto = false;
      }
    }
    novas.forEach((c) => ops.push(gravarNova(c)));
    ops.push({
      col: 'vendas',
      id,
      op: 'set',
      dados: {
        data: vendaEditada ? vendaEditada.data : dia,
        criadaEm: vendaEditada ? vendaEditada.criadaEm : Date.now(),
        clienteId: r.id,
        codigo: form.codigo.trim(),
        peca: form.peca.trim(),
        valor: parseMoney(form.valor),
        pago: form.pago,
        fila,
        temFoto,
        // peça do Farm continua ligada à estampa (senão o estoque "voltaria")
        ...(vendaEditada && vendaEditada.estampaId ? { estampaId: vendaEditada.estampaId, tamanho: vendaEditada.tamanho } : {}),
      },
    });
    await gravar(ops);
    return r.id;
  };

  /* brinde: desconto na lista da cliente (valor negativo, já "pago") */
  const salvarBrinde = async (g, { nome, valor }, existente) => {
    const ok = await gravar([
      {
        col: 'vendas',
        id: existente ? existente.id : novoId(),
        op: 'set',
        dados: {
          data: existente ? existente.data : dia,
          criadaEm: existente ? existente.criadaEm : Date.now(),
          clienteId: g.cliente.id,
          codigo: '',
          peca: nome,
          valor: -Math.abs(valor),
          pago: true,
          brinde: true,
          fila: [],
          temFoto: false,
        },
      },
    ]);
    if (ok) {
      flash(existente ? 'Brinde atualizado' : `Brinde dado para ${g.cliente.nome.split(' ')[0]}`);
      setBrinde(null);
    }
  };

  const tirarBrinde = async (venda) => {
    if (await gravar([{ col: 'vendas', id: venda.id, op: 'apagar' }])) {
      flash('Brinde tirado');
      setBrinde(null);
    }
  };

  /* Farm */
  const salvarEstampa = (e) =>
    gravar([
      {
        col: 'estampas',
        id: e.id || novoId(),
        op: 'set',
        dados: { nome: e.nome, codigo: e.codigo || '', valor: e.valor, qtd: e.qtd, criadaEm: e.criadaEm || Date.now() },
      },
    ]);

  const excluirEstampa = async (e) => {
    if (await gravar([{ col: 'estampas', id: e.id, op: 'apagar' }])) flash('Estampa apagada');
  };

  const venderEstampa = async (estampa, tamanho, nome, clienteId) => {
    const r = resolverCliente(data.clientes, clienteId, nome);
    const ops = [];
    if (r.nova) ops.push(gravarNova(r.nova));
    ops.push({
      col: 'vendas',
      id: novoId(),
      op: 'set',
      dados: {
        data: dia,
        criadaEm: Date.now(),
        clienteId: r.id,
        codigo: estampa.codigo || '',
        peca: `${estampa.nome} - ${tamanho}`,
        valor: estampa.valor,
        pago: false,
        fila: [],
        temFoto: false,
        estampaId: estampa.id,
        tamanho,
      },
    });
    if (await gravar(ops)) flash(`${estampa.nome} ${tamanho} para ${nome}`);
  };

  const passarFila = async (venda) => {
    const fila = venda.fila || [];
    if (fila.length === 0) return;
    const [proxima, ...resto] = fila;
    const r = resolverCliente(data.clientes, proxima.clienteId, proxima.nome);
    const ops = [];
    if (r.nova) ops.push(gravarNova(r.nova));
    ops.push({ col: 'vendas', id: venda.id, op: 'mesclar', dados: { clienteId: r.id, fila: resto, pago: false } });
    if (await gravar(ops)) flash(`Peça passou para ${proxima.nome}`);
  };

  const excluirVenda = async (id) => {
    if (await gravar([{ col: 'vendas', id, op: 'apagar' }, { col: 'fotos', id, op: 'apagar' }])) flash('Peça excluída');
  };

  const mesclarClientes = async (deId, paraId) => {
    const de = data.clientes.find((c) => c.id === deId);
    const para = data.clientes.find((c) => c.id === paraId);
    if (!de || !para) return;

    // A dona junta pelo servidor: além das compras, passam os fretes, o e-mail, CPF, endereço e a senha da área da cliente.
    if (estado.usuario && estado.usuario.papel === 'dono') {
      try {
        await cliente.perfis.juntar(deId, paraId);
        await cliente.sincronizar();
        flash(`${de.nome} foi juntada em ${para.nome}`);
      } catch (e) {
        flash(e.message || 'Não consegui juntar agora. Confira a internet e tente de novo.');
      }
      return;
    }

    const ops = [];
    data.vendas.forEach((v) => {
      const naFila = (v.fila || []).some((f) => f.clienteId === deId);
      if (v.clienteId !== deId && !naFila) return;

      const fila = [];
      (v.fila || []).forEach((f) => {
        const id = f.clienteId === deId ? paraId : f.clienteId;
        if (fila.some((x) => x.clienteId === id)) return; // a mesma pessoa não fica duas vezes na fila
        fila.push({ nome: id === paraId ? para.nome : f.nome, clienteId: id });
      });
      ops.push({ col: 'vendas', id: v.id, op: 'mesclar', dados: { clienteId: v.clienteId === deId ? paraId : v.clienteId, fila } });
    });
    ops.push({
      col: 'clientes',
      id: paraId,
      op: 'mesclar',
      dados: { whatsapp: para.whatsapp || de.whatsapp || '', preExistente: !!(para.preExistente || de.preExistente) },
    });
    // O cadastro antigo só é apagado no último pacote: se algo parar no meio, dá para juntar de novo.
    ops.push({ col: 'clientes', id: deId, op: 'apagar' });
    if (await gravar(ops)) flash(`${de.nome} foi juntada em ${para.nome}`);
  };

  const togglePago = (id, pago) => gravar([{ col: 'vendas', id, op: 'mesclar', dados: { pago: !pago } }]);

  /** Marca várias peças como pagas de uma vez (usado ao encerrar a live). */
  const marcarPagas = (ids) => (ids.length ? gravar(ids.map((id) => ({ col: 'vendas', id, op: 'mesclar', dados: { pago: true } }))) : Promise.resolve(true));

  const carregarFoto = (idVenda) => cliente.foto(idVenda);

  /* exportações */
  const exportarCliente = (g) => {
    const c = g.cliente;
    const todas = comprasDaCliente(data.vendas, c.id);
    setExportar({
      titulo: c.nome,
      whatsapp: c.whatsapp,
      opcoes: [
        {
          rotulo: 'Desta live',
          texto: mensagemDaLive(g, dia, data.config),
          csv: csvVendas(g.vendas, data.clientes),
          arquivo: `${arquivoNome(c.nome)}-${dia}.csv`,
        },
        {
          rotulo: 'Histórico dela',
          texto: mensagemHistorico(c, todas),
          csv: csvVendas(todas, data.clientes),
          arquivo: `${arquivoNome(c.nome)}-historico.csv`,
        },
      ],
    });
  };

  const exportarDia = () => {
    setExportar({
      titulo: `Live de ${dataCurta(dia)}`,
      opcoes: [
        {
          rotulo: 'Live do dia',
          texto: relatorioDoDia(grupos, dia, resumo),
          arquivo: `live-${dia}.xlsx`,
          rotuloArquivo: 'Baixar planilha da live (.xlsx)',
          gerarArquivo: () =>
            new Blob([planilhaDoDia(grupos, dataCurta(dia).replace(/\//g, '-'))], {
              type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            }),
        },
      ],
    });
  };

  const exportarTudo = () => {
    setExportar({
      titulo: 'Histórico completo',
      opcoes: [
        {
          rotulo: 'Tudo',
          texto: relatorioGeral(data.vendas, data.clientes),
          csv: csvVendas(data.vendas, data.clientes),
          arquivo: 'historico-delas-pra-elas.csv',
        },
      ],
    });
  };

  const salvarCliente = async (c) => {
    const dados = { nome: c.nome, whatsapp: c.whatsapp || '', instagram: c.instagram || '', preExistente: !!c.preExistente };
    if (DIA_VALIDO.test(c.criadaEm || '')) dados.criadaEm = c.criadaEm;
    else if (!c.id) dados.criadaEm = todayKey();
    const id = c.id || novoId();
    await gravar([{ col: 'clientes', id, op: 'mesclar', dados }]);
    return id;
  };

  const salvarConfig = (cfg) => gravar([{ col: 'config', id: 'geral', op: 'mesclar', dados: cfg }]);

  if (estado.tela === 'abrindo') return <TelaSimples>Abrindo…</TelaSimples>;

  if (estado.tela === 'falha') {
    return (
      <TelaSimples>
        <p style={{ margin: '0 0 16px' }}>{estado.falhaInicial}</p>
        <button style={S.cta} onClick={() => cliente.tentarDeNovo()}>
          Tentar de novo
        </button>
      </TelaSimples>
    );
  }

  if (estado.tela === 'entrada') {
    return <Entrada primeiroAcesso={estado.primeiroAcesso} sessaoPerdida={estado.sessaoPerdida} aoEntrar={cliente.entrar} aoCriar={cliente.criarPrimeiraConta} />;
  }

  if (estado.tela === 'carregando') {
    return (
      <TelaSimples>
        <p style={{ margin: 0 }}>{estado.conexao === 'ok' ? 'Carregando os dados…' : 'Sem conexão com o servidor. Tentando de novo…'}</p>
      </TelaSimples>
    );
  }

  return (
    <Moldura pagina="app" ativo={tab} usuario={estado.usuario} aoNavegar={setTab} aoConta={() => setConta('menu')}>
    <div style={S.screen}>
      <div class="painel-pagina" style={S.frame}>
        <h1 class="so-computador" style={S.tituloPagina}>{TITULO_DA_ABA[tab]}</h1>
        <header class="so-celular" style={S.header}>
          <div style={S.brandRow}>
            <span style={S.brand}>Delas para Elas</span>
            <button style={S.linkBtn} onClick={() => setConta('menu')}>
              Conta
            </button>
          </div>
          <div style={S.tabs}>
            <button
              style={{ ...S.tab, ...(tab === 'hoje' ? S.tabOn : {}) }}
              onClick={() => setTab('hoje')}
            >
              Live
            </button>
            <button style={{ ...S.tab, ...(tab === 'farm' ? S.tabOn : {}) }} onClick={() => setTab('farm')}>
              Farm
            </button>
            <button
              style={{ ...S.tab, ...(tab === 'calendario' ? S.tabOn : {}) }}
              onClick={() => setTab('calendario')}
            >
              Calendário
            </button>
            <button
              style={{ ...S.tab, ...(tab === 'clientes' ? S.tabOn : {}) }}
              onClick={() => setTab('clientes')}
            >
              Clientes
            </button>
            {estado.usuario && estado.usuario.papel === 'dono' && (
              <>
                <a style={{ ...S.tab, textDecoration: 'none' }} href="/fretes.html">
                  Fretes
                </a>
                <a style={{ ...S.tab, textDecoration: 'none' }} href="/fretes.html#painel">
                  Painel
                </a>
              </>
            )}
          </div>
        </header>

        <FaixaDeConexao conexao={estado.conexao} pendentes={estado.pendentes} />

        {tab === 'hoje' ? (
          <>
            <div style={S.dateRow}>
              <button style={S.arrow} onClick={() => setDia(shiftKey(dia, -1))} aria-label="Dia anterior">
                ‹
              </button>
              <div style={{ textAlign: 'center' }}>
                <button style={S.dateTxt} onClick={() => setTab('calendario')}>
                  {dateLabel(dia)}
                </button>
                {dia !== todayKey() && (
                  <button style={S.todayBtn} onClick={() => setDia(todayKey())}>
                    voltar para hoje
                  </button>
                )}
              </div>
              <button
                style={{ ...S.arrow, opacity: dia >= todayKey() ? 0.25 : 1 }}
                disabled={dia >= todayKey()}
                onClick={() => setDia(shiftKey(dia, 1))}
                aria-label="Próximo dia"
              >
                ›
              </button>
            </div>

            {dia === todayKey() && <AvisoDeLive onFlash={flash} />}

            <Resumo r={resumo} />

            <main style={S.list}>
              {grupos.length === 0 ? (
                <div style={S.empty}>
                  <p style={S.emptyTitle}>Nenhuma peça lançada neste dia.</p>
                  <p style={S.emptyTxt}>
                    Toque em <strong>Lançar peça</strong> assim que a primeira venda sair.
                  </p>
                </div>
              ) : (
                <>
                  {grupos.length > 4 && (
                    <input
                      style={{ ...S.input, marginBottom: 12 }}
                      value={buscaLive}
                      onChange={(e) => setBuscaLive(e.target.value)}
                      placeholder={`Buscar entre as ${grupos.length} clientes do dia`}
                      aria-label="Buscar cliente na live"
                    />
                  )}
                  {gruposVisiveis.length === 0 && <p style={S.notaPequena}>Nenhuma cliente com esse nome neste dia.</p>}
                  {gruposVisiveis.map((g) => (
                    <GrupoCliente
                      key={g.cliente?.id || 'x'}
                      g={g}
                      dia={dia}
                      onToggle={togglePago}
                      onEdit={(v) => setSheet({ mode: 'edit', venda: v })}
                      onExportar={() => exportarCliente(g)}
                      onBrinde={(venda) => setBrinde({ g, venda })}
                    />
                  ))}
                </>
              )}
              {grupos.length > 0 && (
                <>
                  <button style={{ ...S.ctaSecundario, marginTop: 8 }} onClick={() => setEncerrar(true)}>
                    Encerrar a live
                  </button>
                  <button style={S.ctaGhost} onClick={exportarDia}>
                    Exportar relatório do dia
                  </button>
                </>
              )}
              <div style={{ height: 96 }} />
            </main>

            <div class="painel-doca" style={S.dock}>
              <button style={S.cta} onClick={() => setSheet({ mode: 'new' })}>
                Lançar peça
              </button>
            </div>
          </>
        ) : tab === 'farm' ? (
          <Farm
            estampas={data.estampas || []}
            vendas={data.vendas}
            clientes={data.clientes}
            onSalvar={salvarEstampa}
            onExcluir={excluirEstampa}
            onVender={venderEstampa}
            onFlash={flash}
          />
        ) : tab === 'calendario' ? (
          <Calendario
            data={data}
            dia={dia}
            onEscolher={(d) => {
              setDia(d);
              setTab('hoje');
            }}
          />
        ) : (
          <Clientes
            data={data}
            dia={dia}
            onSave={salvarCliente}
            onFlash={flash}
            onExport={() => setBackup(JSON.stringify(data, null, 2))}
            onExportTudo={exportarTudo}
            onMesclar={mesclarClientes}
            onEditarMensagem={() => setMsg(true)}
            perfis={estado.usuario && estado.usuario.papel === 'dono' ? cliente.perfis : null}
          />
        )}
      </div>

      {sheet && (
        <SheetVenda
          mode={sheet.mode}
          venda={sheet.venda}
          clientes={data.clientes}
          vendasDoDia={vendasDoDia}
          onClose={() => setSheet(null)}
          onSave={salvarVenda}
          onDelete={excluirVenda}
          onPassar={passarFila}
          onFlash={flash}
          carregarFoto={carregarFoto}
        />
      )}

      {exportar && (
        <SheetExport dados={exportar} onClose={() => setExportar(null)} onFlash={flash} />
      )}

      {msg && (
        <SheetMensagem
          config={data.config || CONFIG_PADRAO}
          onClose={() => setMsg(false)}
          onFlash={flash}
          onSave={salvarConfig}
        />
      )}

      {brinde && (
        <SheetBrinde
          cliente={brinde.g.cliente}
          brinde={brinde.venda}
          onClose={() => setBrinde(null)}
          onSalvar={(dados) => salvarBrinde(brinde.g, dados, brinde.venda)}
          onTirar={() => tirarBrinde(brinde.venda)}
        />
      )}

      {encerrar && (
        <SheetEncerrar
          grupos={grupos}
          dia={dia}
          config={data.config}
          onMarcarPago={marcarPagas}
          onExportarDia={() => {
            setEncerrar(false);
            exportarDia();
          }}
          onClose={() => setEncerrar(false)}
          onFlash={flash}
        />
      )}

      {backup && <SheetBackup texto={backup} onClose={() => setBackup(null)} onFlash={flash} />}

      {conta === 'menu' && (
        <SheetConta
          usuario={estado.usuario}
          pendentes={estado.pendentes}
          aoFechar={() => setConta(null)}
          aoAbrir={setConta}
          aoSair={async () => {
            await cliente.sair();
            history.replaceState(null, '', '/'); // quem entrar depois começa pela Live
          }}
        />
      )}
      {conta === 'senha' && <SheetTrocarSenha aoFechar={() => setConta(null)} aoTrocar={cliente.trocarSenha} aoAvisar={flash} />}
      {conta === 'equipe' && <SheetEquipe aoFechar={() => setConta(null)} equipe={cliente.equipe} meuEmail={estado.usuario.email} aoAvisar={flash} />}
      {conta === 'restaurar' && <SheetRestaurar aoFechar={() => setConta(null)} aoImportar={cliente.importarBackup} aoAvisar={flash} />}

      {toast && <div style={S.toast}>{toast}</div>}
    </div>
    </Moldura>
  );
}

/* ── ponto de entrada ───────────────────────────────────── */
async function abrir() {
  carregarFontes();
  const cliente = criarCliente({ armazem: await criarArmazem() });
  createRoot(document.getElementById('app')).render(
    <Barreira>
      <App cliente={cliente} />
    </Barreira>,
  );
  cliente.iniciar();
}

abrir();
