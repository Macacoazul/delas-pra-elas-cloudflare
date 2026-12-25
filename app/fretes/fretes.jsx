import React, { useState, useEffect, useMemo, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import {
  t, S, sans, display, norm, brl, brlCentavos, lerNumero, soDigitos, num, pesoTexto,
  dataHora, diaMes, httpsOuVazio, waLink, preencher, configDoBanco, CONFIG_FRETE_PADRAO, linkDoFrete,
} from './base.js';
import { chamar, quemSou, listarClientes, acompanharFretes, lerDadosDaLive, gravarNoApp, statusDaLive, marcarLive } from './dados.js';
import { PainelLoja, Pagamentos, Relatorios, situacaoDasClientes } from './secoes.jsx';
import { carregarFontes } from '../estilos.js';
import { Folha, LinhaCopiavel, ChipStatus, BotaoAcao, ConfirmarDuplo } from './componentes.jsx';
import { SheetAjustes, SheetConexoes } from './ajustes.jsx';
import { ListaDaSemana } from './semana.jsx';
import { SacolinhasAtivas, CartaoEmbalar } from './postagens.jsx';
import { Moldura } from '../moldura.jsx';

const primeiroNome = (s) => String(s || '').trim().split(/\s+/)[0] || '';

/* ── como cada situação aparece na lista ────────────────── */
function situacao(f, agora) {
  const p = f.pagamento;
  switch (f.status) {
    case 'criado':
      return f.cep ? { txt: 'Cliente escolhendo o frete', cor: 'amber' } : { txt: 'Aguardando a cliente abrir o link', cor: 'amber' };
    case 'aguardando_pagamento':
      return p && p.status === 'pending' && p.expiraEm && p.expiraEm < agora
        ? { txt: p.tipo === 'checkout' ? 'Link de pagamento venceu' : 'Pix venceu sem pagamento', cor: 'amber' }
        : { txt: p && p.tipo === 'checkout' ? 'Aguardando o pagamento' : 'Aguardando o Pix', cor: 'amber' };
    case 'pago':
      return { txt: 'Pago · gerar etiqueta', cor: 'green' };
    case 'etiqueta':
      return f.despachadoEm ? { txt: 'Despachado · aguardando o bip', cor: 'green' } : { txt: 'Etiqueta pronta · embalar e postar', cor: 'green' };
    case 'postado':
      return { txt: 'Postado · a caminho', cor: 'neutral' };
    case 'entregue':
      return { txt: 'Entregue', cor: 'neutral' };
    case 'quitado':
      return { txt: 'Peças pagas pelo site', cor: 'green' };
    case 'cancelado':
      return { txt: 'Cancelado', cor: 'neutral' };
    default:
      return { txt: f.status || '—', cor: 'neutral' };
  }
}

/* As seções da loja: no computador, pelo menu da esquerda; no celular, pela fileira de abas abaixo do título. */
const SECOES_DA_LOJA = ['painel', 'pagamentos', 'fretes', 'relatorios'];
const TITULOS_DA_LOJA = { painel: 'Painel', pagamentos: 'Pagamentos', fretes: 'Fretes e postagens', relatorios: 'Relatórios' };

/* Fretes e postagens em quatro blocos, na ordem da operação:
   sacolinhas ativas (pagaram peças e ainda não pediram envio) → lista da semana (pediram envio: cotação/pagamento do frete)
   → prontos para embalar (frete pago: etiqueta e postagem) → postados/concluídos. As cobranças só de peças ficam em Pagamentos. */
const ehEnvio = (f) => f.tipo !== 'pecas';
const FILTROS = [
  ['ativos', 'Em andamento', (f) => ehEnvio(f) && f.status !== 'entregue' && f.status !== 'cancelado'],
  ['sacolinhas', 'Sacolinhas ativas', () => false],
  ['aguardando', 'Lista da semana', (f) => ehEnvio(f) && (f.status === 'criado' || f.status === 'aguardando_pagamento')],
  ['embalar', 'Prontos para embalar', (f) => ehEnvio(f) && (f.status === 'pago' || f.status === 'etiqueta')],
  ['postados', 'Postados / concluídos', (f) => ehEnvio(f) && (f.status === 'postado' || f.status === 'entregue')],
  ['todos', 'Todos', () => true],
];
const ESTEIRA = [
  ['sacolinhas', 'Sacolinhas ativas', 'pagaram peças, sem pedir envio'],
  ['aguardando', 'Lista da semana', 'aguardando cotação ou pagamento do frete'],
  ['embalar', 'Prontos para embalar', 'frete pago · etiqueta e postagem'],
  ['postados', 'Postados / concluídos', 'a caminho e entregues'],
];
/* nomes antigos dos filtros (atalhos do Painel e #postagens) */
const FILTRO_ANTIGO = { etiqueta: 'embalar', postar: 'embalar', caminho: 'postados', entregues: 'postados' };
/* Em andamento: o que pede ação primeiro. */
const GRUPOS_ANDAMENTO = [
  ['pago', 'Prontos para embalar · gerar a etiqueta'],
  ['etiqueta', 'Prontos para embalar · imprimir e postar'],
  ['aguardando_pagamento', 'Lista da semana · esperando o pagamento do frete'],
  ['criado', 'Lista da semana · esperando a cotação ou a escolha do frete'],
  ['postado', 'Postados · a caminho'],
];

function textoPagamento(f, agora) {
  const p = f.pagamento;
  if (!p) return f.status === 'cancelado' ? '—' : 'A cliente ainda não escolheu o frete';
  if (p.status === 'approved') return `Pago em ${dataHora(p.pagoEm)}`;
  if (p.status === 'pending') {
    const nome = p.tipo === 'checkout' ? 'o pagamento' : 'o Pix';
    return p.expiraEm > agora ? `Aguardando ${nome} (vale até ${dataHora(p.expiraEm)})` : p.tipo === 'checkout' ? 'Link de pagamento venceu' : 'Pix venceu sem pagamento';
  }
  if (p.status === 'refunded') return 'Pagamento estornado';
  return { expired: 'Venceu', cancelled: 'Cancelado', rejected: 'Recusado' }[p.status] || String(p.status);
}

/* ── lista ──────────────────────────────────────────────── */
function CartaoFrete({ f, agora, onAbrir }) {
  const s = situacao(f, agora);
  const preco = f.servico ? brlCentavos(f.servico.precoCentavos) : '';
  const pacote = f.caixa ? `${f.caixa.nome} · ${pesoTexto(f.pesoKg)}` : '';
  const destino = f.cidade ? `${f.cidade}/${f.uf}` : '';
  return (
    <button style={{ ...S.card, ...(f.status === 'pago' ? { borderColor: t.green } : {}) }} onClick={() => onAbrir(f.id)}>
      <div style={S.cardTop}>
        <div style={{ minWidth: 0 }}>
          <div style={S.cliNome}>{f.clienteNome}</div>
          <div style={S.cliSub}>
            {[pacote, destino, f.servico ? `${f.servico.empresa} ${f.servico.nome}` : ''].filter(Boolean).join(' · ')}
          </div>
        </div>
        {preco && <div style={S.preco}>{preco}</div>}
      </div>
      <ChipStatus cor={s.cor}>{s.txt}</ChipStatus>
      <span style={{ fontSize: 12, color: t.inkFaint, marginLeft: 8 }}>{dataHora(f.criadoEm)}</span>
      {f.alerta && f.alerta.texto && <div style={S.alertaLinha}>{f.alerta.texto}</div>}
    </button>
  );
}

/* ── novo frete ─────────────────────────────────────────── */
const PESOS_RAPIDOS = [0.3, 0.5, 1, 1.5, 2, 3];

function SheetNovo({ clientes, config, onClose, onFlash, aoMudar, clienteInicial }) {
  const [nome, setNome] = useState(clienteInicial ? clienteInicial.nome : '');
  const [cliente, setCliente] = useState(clienteInicial || null);
  const [wpp, setWpp] = useState(clienteInicial ? clienteInicial.whatsapp || '' : '');
  const [caixaId, setCaixaId] = useState(config.caixas[0].id);
  const [peso, setPeso] = useState('');
  const [declarado, setDeclarado] = useState(String(config.valorDeclaradoPadrao).replace('.', ','));
  const [conteudo, setConteudo] = useState(config.conteudoPadrao);
  const [obs, setObs] = useState('');
  const [mais, setMais] = useState(false);
  const [live, setLive] = useState(null);
  const [vendas, setVendas] = useState([]);
  const [marcadas, setMarcadas] = useState([]);
  const [erro, setErro] = useState('');
  const [salvando, setSalvando] = useState(false);
  const [criado, setCriado] = useState(null);

  const sugestoes = useMemo(() => {
    const q = norm(nome);
    if (!q || cliente) return [];
    return clientes.filter((c) => norm(c.nome).includes(q)).slice(0, 6);
  }, [nome, cliente, clientes]);

  /* Total das peças da cliente na última live: ajuda a preencher o valor declarado (o seguro do envio). */
  useEffect(() => {
    setLive(null);
    setVendas([]);
    setMarcadas([]);
    if (!cliente || !cliente.id) return undefined;
    let vivo = true;
    chamar('vendasDaCliente', { clienteId: cliente.id })
      .then((lista) => {
        if (!vivo || !Array.isArray(lista) || !lista.length) return;
        const ultima = lista.reduce((m, v) => (v.data > m ? v.data : m), '');
        const total = lista.filter((v) => v.data === ultima).reduce((x, v) => x + (Number(v.valor) || 0), 0);
        if (total > 0) setLive({ data: ultima, total });
        // Peças ainda não pagas: já vêm marcadas as da live mais recente que tem peça em aberto.
        const abertas = lista.filter((v) => !v.pago && v.valor > 0).sort((a, b) => (a.data < b.data ? 1 : a.data > b.data ? -1 : 0));
        setVendas(abertas);
        if (abertas.length) setMarcadas(abertas.filter((v) => v.data === abertas[0].data).map((v) => v.id));
      })
      .catch(() => {});
    return () => {
      vivo = false;
    };
  }, [cliente]);

  const escolher = (c) => {
    setCliente(c);
    setNome(c.nome);
    setWpp(c.whatsapp || '');
    setErro('');
  };

  const alternar = (id) => setMarcadas((m) => (m.includes(id) ? m.filter((x) => x !== id) : [...m, id]));
  const totalPecas = vendas.filter((v) => marcadas.includes(v.id)).reduce((x, v) => x + v.valor, 0);

  const criar = async () => {
    const pesoNum = lerNumero(peso);
    const declNum = lerNumero(declarado);
    if (nome.trim().length < 2) return setErro('Escreva o nome da cliente.');
    if (!config.origemCep) return setErro('Antes de criar links, informe o CEP de origem em Ajustes.');
    if (!Number.isFinite(pesoNum) || pesoNum < 0.01 || pesoNum > 30) return setErro('Informe o peso em kg (entre 0,01 e 30).');
    if (!Number.isFinite(declNum) || declNum < 1 || declNum > 10000) return setErro('O valor declarado deve ficar entre R$ 1,00 e R$ 10.000,00.');
    setSalvando(true);
    setErro('');
    try {
      const r = await chamar('criarFrete', {
        clienteId: cliente ? cliente.id : '',
        clienteNome: nome.trim(),
        whatsapp: soDigitos(wpp),
        caixaId,
        pesoKg: pesoNum,
        valorDeclarado: declNum,
        conteudo: conteudo.trim(),
        observacao: obs.trim(),
        vendaIds: marcadas,
      });
      aoMudar();
      setCriado({ ...r, nome: nome.trim(), whatsapp: wpp, comPecas: marcadas.length > 0 });
    } catch (e) {
      setErro(e.message);
    }
    setSalvando(false);
  };

  if (criado) {
    const link = linkDoFrete(config, criado.token);
    const mensagem = preencher(config.mensagemLink, { nome: primeiroNome(criado.nome), link });
    return (
      <Folha titulo="Link pronto" onClose={onClose}>
        <p style={{ ...S.subtitulo, lineHeight: 1.5 }}>
          Envie para <strong>{primeiroNome(criado.nome)}</strong>. Ela digita o CEP, escolhe o frete e paga{' '}
          {criado.comPecas ? 'as peças e o frete de uma vez' : 'o frete'}, com Pix, cartão de crédito ou débito. Você é avisada aqui quando cair.
        </p>
        <LinhaCopiavel texto={link} onCopiado={(ok) => onFlash(ok ? 'Link copiado' : 'Não consegui copiar')} />
        <a style={{ ...S.ctaVerde, marginTop: 14 }} href={waLink(criado.whatsapp, mensagem)} target="_blank" rel="noopener noreferrer">
          Enviar pelo WhatsApp
        </a>
        <button
          style={S.ctaGhost}
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(mensagem);
              onFlash('Mensagem copiada');
            } catch {
              onFlash('Não consegui copiar');
            }
          }}
        >
          Copiar a mensagem pronta
        </button>
        <button style={{ ...S.ctaGhost, border: 'none' }} onClick={onClose}>
          Concluir
        </button>
      </Folha>
    );
  }

  return (
    <Folha titulo="Novo frete" onClose={onClose}>
      <label style={{ ...S.label, marginTop: 4 }}>Cliente</label>
      <input
        style={S.input}
        value={nome}
        placeholder="Nome da cliente"
        autoCapitalize="words"
        onChange={(e) => {
          setNome(e.target.value);
          setCliente(null);
          setErro('');
        }}
      />
      {sugestoes.length > 0 && (
        <div style={S.sugBox}>
          {sugestoes.map((c) => (
            <button key={c.id} style={S.sugItem} onClick={() => escolher(c)}>
              <span>{c.nome}</span>
              <span style={{ fontSize: 13, color: t.inkFaint }}>{c.whatsapp || ''}</span>
            </button>
          ))}
        </div>
      )}

      <label style={S.label}>WhatsApp da cliente</label>
      <input style={S.input} type="tel" inputMode="tel" placeholder="(47) 99999-9999" value={wpp} onChange={(e) => setWpp(e.target.value)} />

      {cliente && vendas.length > 0 && (
        <>
          <label style={S.label}>Peças neste link (cobradas junto com o frete)</label>
          <div style={S.sugBox}>
            {vendas.map((v) => (
              <button key={v.id} style={S.sugItem} onClick={() => alternar(v.id)} role="checkbox" aria-checked={marcadas.includes(v.id)}>
                <span>
                  {marcadas.includes(v.id) ? '☑' : '☐'} {v.peca || 'Peça'} <span style={{ fontSize: 12, color: t.inkFaint }}>· live de {diaMes(v.data)}</span>
                </span>
                <span style={{ fontSize: 14 }}>{brl(v.valor)}</span>
              </button>
            ))}
          </div>
          <p style={S.ajuda}>
            {marcadas.length
              ? `${marcadas.length} peça(s) · ${brl(totalPecas)}. A cliente paga isso + o frete de uma vez, e as peças são marcadas como pagas sozinhas quando o pagamento cair.`
              : 'Nenhuma peça marcada: o link cobra só o frete.'}
          </p>
        </>
      )}

      <label style={S.label}>Caixa</label>
      <div style={S.segmento} role="group" aria-label="Caixa">
        {config.caixas.map((c) => (
          <button key={c.id} style={{ ...S.segBtn, ...(caixaId === c.id ? S.segOn : {}) }} onClick={() => setCaixaId(c.id)} aria-pressed={caixaId === c.id}>
            <div>{c.nome}</div>
            <div style={{ fontSize: 12, marginTop: 2, opacity: 0.85 }}>
              {num(c.comprimento)}×{num(c.largura)}×{num(c.altura)} cm
            </div>
          </button>
        ))}
      </div>
      <p style={S.ajuda}>Comprimento × largura × altura. Para mudar as caixas: Ajustes.</p>

      <label style={S.label}>Peso do pacote (kg)</label>
      <input style={S.input} inputMode="decimal" placeholder="Ex.: 0,8" value={peso} onChange={(e) => { setPeso(e.target.value); setErro(''); }} />
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 8 }}>
        {PESOS_RAPIDOS.map((p) => (
          <button key={p} style={S.dica} onClick={() => { setPeso(String(p).replace('.', ',')); setErro(''); }}>
            {pesoTexto(p)}
          </button>
        ))}
      </div>

      <label style={S.label}>Valor declarado (seguro do envio)</label>
      <input style={S.input} inputMode="decimal" value={declarado} onChange={(e) => setDeclarado(e.target.value)} />
      {live && (
        <div style={{ marginTop: 8 }}>
          <button style={S.dica} onClick={() => setDeclarado(String(live.total.toFixed(2)).replace('.', ','))}>
            {brl(live.total)} · peças da live de {diaMes(live.data)}
          </button>
        </div>
      )}
      <p style={S.ajuda}>Este valor serve para o seguro e para a etiqueta; não é cobrado da cliente.</p>

      <button style={{ ...S.linkRose, marginTop: 14 }} onClick={() => setMais(!mais)}>
        {mais ? 'Ocultar' : 'Mais opções'}
      </button>
      {mais && (
        <>
          <label style={{ ...S.label, marginTop: 6 }}>Conteúdo (aparece na etiqueta)</label>
          <input style={S.input} value={conteudo} maxLength={80} onChange={(e) => setConteudo(e.target.value)} />
          <label style={S.label}>Observação só sua (a cliente não vê)</label>
          <input style={S.input} value={obs} maxLength={200} onChange={(e) => setObs(e.target.value)} />
        </>
      )}

      {erro && <p style={S.erro} role="alert">{erro}</p>}
      <BotaoAcao estilo={{ ...S.cta, marginTop: 20 }} ocupado={salvando} rotulo="Gerar link" rotuloOcupado="Gerando…" onClick={criar} />
    </Folha>
  );
}

/* ── detalhe do frete ───────────────────────────────────── */
function SheetDetalhe({ f, config, onClose, onFlash, aoMudar }) {
  const [ocupado, setOcupado] = useState('');
  const [pontos, setPontos] = useState(null); // pontos de postagem da transportadora (quando ela exige)
  const [erro, setErro] = useState('');
  const [etq, setEtq] = useState(null);
  const [confirmar, setConfirmar] = useState(null);
  const agora = Date.now();

  if (!f) {
    return (
      <Folha titulo="Frete" onClose={onClose}>
        <p style={S.subtitulo}>Este frete não está mais na lista.</p>
      </Folha>
    );
  }

  const nome = primeiroNome(f.clienteNome);
  const link = linkDoFrete(config, f.token);
  const s = situacao(f, agora);
  const r = f.rastreio && f.rastreio.codigo ? f.rastreio : null;
  const etiquetaPronta = f.etiqueta && f.etiqueta.etapa === 'gerada';
  const servicoTxt = f.servico ? `${f.servico.empresa} ${f.servico.nome}` : '';
  const precisaPonto = !!(f.etiqueta && /ponto de postagem|ag[eê]ncia|agency/i.test(f.etiqueta.erro || ''));

  const rodar = async (qual, fn) => {
    if (ocupado) return;
    setOcupado(qual);
    setErro('');
    try {
      await fn();
      aoMudar();
    } catch (e) {
      setErro(e.message);
    }
    setOcupado('');
  };

  const conferir = () =>
    rodar('conferir', async () => {
      await chamar('atualizarFrete', { freteId: f.id });
      onFlash('Conferido agora');
    });

  const gerar = (confirmarDiferenca) =>
    rodar('gerar', async () => {
      const resp = await chamar('gerarEtiqueta', { freteId: f.id, confirmarDiferenca: !!confirmarDiferenca });
      if (resp.precisaConfirmar) {
        setConfirmar(resp);
        return;
      }
      setConfirmar(null);
      setEtq(resp);
      onFlash('Etiqueta pronta');
    });

  const buscarPontos = () =>
    rodar('pontos', async () => {
      setPontos(await chamar('agenciasDoFrete', { freteId: f.id }));
    });

  const escolherPonto = (a) =>
    rodar('ponto', async () => {
      await chamar('escolherAgencia', { empresaId: pontos.empresaId, agenciaId: a.id, nome: `${a.nome} — ${a.endereco}${a.cidade ? ` (${a.cidade})` : ''}` });
      setPontos({ ...pontos, escolhida: a.id });
      onFlash('Ponto de postagem salvo. Agora gere a etiqueta.');
    });

  const abrirEtiqueta = () =>
    rodar('imprimir', async () => {
      const resp = await chamar('urlEtiqueta', { freteId: f.id });
      setEtq({ url: resp.url, avisoImpressao: '', codigo: r ? r.codigo : '' });
    });

  const despachar = (desfazer) =>
    rodar('despachar', async () => {
      await chamar('marcarDespachado', { freteId: f.id, desfazer });
      onFlash(desfazer ? 'Desfeito' : 'Marcado como entregue à transportadora');
    });

  const cancelar = () =>
    rodar('cancelar', async () => {
      await chamar('cancelarFrete', { freteId: f.id });
      onFlash('Link cancelado');
      onClose();
    });

  const urlEtiqueta = httpsOuVazio(etq && etq.url);
  const urlRastreio = httpsOuVazio(r && r.url);
  const msgRastreio = r
    ? `Oi ${nome}! Seu pedido foi enviado 🎉\n${servicoTxt ? `${servicoTxt} · ` : ''}código de rastreio: ${r.codigo}\nAcompanhe aqui: ${link}`
    : '';
  const msgLink = preencher(config.mensagemLink, { nome, link });

  const linhas = (pares) =>
    pares
      .filter((p) => p[1])
      .map((p) => (
        <div key={p[0]} style={S.linha}>
          <span style={S.linhaRot}>{p[0]}</span>
          <span style={{ textAlign: 'right' }}>{p[1]}</span>
        </div>
      ));

  const jaPago = f.status === 'pago' || f.status === 'etiqueta' || f.status === 'postado' || f.status === 'entregue';

  const blocoLink = (
    <>
    {f.status !== 'cancelado' && (
      <div style={S.bloco}>
        <p style={S.blocoTitulo}>Link da cliente</p>
        <LinhaCopiavel texto={link} onCopiado={(ok) => onFlash(ok ? 'Link copiado' : 'Não consegui copiar')} />
        <a style={{ ...S.ctaGhost, marginTop: 10 }} href={waLink(f.whatsapp, r && f.status !== 'criado' ? msgRastreio : msgLink)} target="_blank" rel="noopener noreferrer">
          {r && f.status !== 'criado' ? 'Avisar o rastreio pelo WhatsApp' : 'Reenviar pelo WhatsApp'}
        </a>
      </div>
    )}
    </>
  );

  const blocoPacote = (
    <>
    <div style={S.bloco}>
      <p style={S.blocoTitulo}>Pacote</p>
      {linhas([
        ['Caixa', f.caixa ? `${f.caixa.nome} · ${num(f.caixa.comprimento)}×${num(f.caixa.largura)}×${num(f.caixa.altura)} cm` : ''],
        ['Peso', pesoTexto(f.pesoKg)],
        ['Valor declarado', f.declaradoCentavos ? brlCentavos(f.declaradoCentavos) : ''],
        ['Conteúdo', f.conteudo],
        ['Observação', f.observacao],
      ])}
    </div>
    </>
  );

  const blocoEntrega = (
    <>
    <div style={S.bloco}>
      <p style={S.blocoTitulo}>Entrega e pagamento</p>
      {linhas([
        ['Destino', f.cidade ? `${f.cidade}/${f.uf}${f.cep ? ` · CEP ${String(f.cep).replace(/^(\d{5})(\d{3})$/, '$1-$2')}` : ''}` : ''],
        ['Frete', servicoTxt],
        ['Prazo', f.servico && f.servico.prazoDias ? `até ${f.servico.prazoDias} dias úteis` : ''],
        ['Valor do frete', f.servico ? brlCentavos(f.servico.precoCentavos) : ''],
        ['Peças', Array.isArray(f.pecas) && f.pecas.length ? `${f.pecas.map((x) => x.nome).join(', ')} · ${brlCentavos(f.pecasCentavos)}` : ''],
        ['No pacote', Array.isArray(f.itens) && f.itens.length ? `${f.itens.map((x) => x.nome).join(', ')} (já pagas antes; este link cobra só o frete)` : ''],
        ['Brinde', f.descontoCentavos ? `${(f.brindes || []).map((b) => b.nome).join(', ')} · desconto de ${brlCentavos(f.descontoCentavos)}` : ''],
        ['Pedido', f.pedidoPelaCliente ? 'pela cliente, na Minha central' : ''],
        ['Total cobrado', f.pagamento && f.pagamento.valorCentavos ? brlCentavos(f.pagamento.valorCentavos) : ''],
        ['Pagamento', textoPagamento(f, agora)],
      ])}
      {f.status === 'aguardando_pagamento' && (
        <BotaoAcao estilo={S.ctaGhost} ocupado={ocupado === 'conferir'} rotulo="Conferir o pagamento agora" rotuloOcupado="Conferindo…" onClick={conferir} />
      )}
    </div>
    </>
  );

  const blocoGerar = (
    <>
    {confirmar && (
      <div style={S.caixaAviso} role="alert">
        O Melhor Envio vai cobrar <strong>{brlCentavos(confirmar.precoCentavos)}</strong>, mas a cliente pagou{' '}
        <strong>{brlCentavos(confirmar.pagoCentavos)}</strong>. A diferença sai do seu saldo. Gerar mesmo assim?
        <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
          <button style={{ ...S.ctaGhost, marginTop: 0, flex: 1, background: t.surface }} onClick={() => setConfirmar(null)}>
            Agora não
          </button>
          <BotaoAcao estilo={{ ...S.cta, flex: 1, padding: '13px 10px', fontSize: 15 }} ocupado={ocupado === 'gerar'} rotulo="Gerar mesmo assim" onClick={() => gerar(true)} />
        </div>
      </div>
    )}

    {f.status === 'pago' && !confirmar && (
      <>
        {precisaPonto && (
          <div style={S.bloco}>
            <p style={S.blocoTitulo}>Ponto de postagem</p>
            {!pontos ? (
              <>
                <p style={{ ...S.ajuda, marginTop: 0 }}>Essa transportadora não busca em casa: escolha onde você vai deixar o pacote. A escolha fica salva para os próximos envios dela.</p>
                <BotaoAcao estilo={S.ctaGhost} ocupado={ocupado === 'pontos'} rotulo="Escolher ponto de postagem" rotuloOcupado="Buscando os pontos…" onClick={buscarPontos} />
              </>
            ) : pontos.agencias.length === 0 ? (
              <p style={S.ajuda}>
                A {pontos.empresa} não tem ponto de postagem em {pontos.uf}. Para este frete, cancele e gere um link novo para a cliente escolher outra transportadora.
              </p>
            ) : (
              <>
                <p style={{ ...S.ajuda, marginTop: 0 }}>
                  Pontos da {pontos.empresa} em {pontos.uf} ({pontos.cidade ? `os de ${pontos.cidade} primeiro` : 'confira a cidade em Ajustes'}):
                </p>
                <div style={{ maxHeight: 260, overflowY: 'auto' }}>
                  {pontos.agencias.map((a) => (
                    <button
                      key={a.id}
                      style={{ ...S.ctaGhost, marginTop: 6, textAlign: 'left', fontSize: 14, background: pontos.escolhida === a.id ? t.greenSoft : t.surface }}
                      disabled={ocupado === 'ponto'}
                      onClick={() => escolherPonto(a)}
                      aria-pressed={pontos.escolhida === a.id}
                    >
                      <strong>{pontos.escolhida === a.id ? '✓ ' : ''}{a.nome}</strong>
                      <br />
                      <span style={{ color: t.inkSoft }}>{[a.endereco, a.cidade].filter(Boolean).join(' · ')}</span>
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        )}
        <BotaoAcao estilo={{ ...S.cta, marginTop: 16 }} ocupado={ocupado === 'gerar'} rotulo="Gerar etiqueta" rotuloOcupado="Gerando a etiqueta… pode levar um minuto" onClick={() => gerar(false)} />
        <p style={S.ajuda}>Compra a etiqueta no Melhor Envio com o saldo da sua carteira de lá.</p>
      </>
    )}
    </>
  );

  const blocoEtiqueta = (
    <>
    {(f.status === 'etiqueta' || f.status === 'postado' || f.status === 'entregue') && (
      <div style={S.bloco}>
        <p style={S.blocoTitulo}>Etiqueta e rastreio</p>
        {r ? (
          <>
            <LinhaCopiavel texto={r.codigo} onCopiado={(ok) => onFlash(ok ? 'Código copiado' : 'Não consegui copiar')} />
            <p style={S.ajuda}>
              {f.status === 'entregue'
                ? `Entregue${r.entregueEm ? ` em ${dataHora(r.entregueEm)}` : ''}.`
                : f.status === 'postado'
                  ? `Postado${r.postadoEm ? ` em ${dataHora(r.postadoEm)}` : ''}.`
                  : 'O código só começa a andar depois da postagem.'}{' '}
              A cliente acompanha pelo mesmo link que recebeu.
            </p>
          </>
        ) : (
          <p style={S.ajuda}>O código de rastreio ainda não apareceu. Toque em “Sincronizar rastreio”.</p>
        )}
        {urlEtiqueta ? (
          <>
            <a style={{ ...S.ctaVerde, marginTop: 12 }} href={urlEtiqueta} target="_blank" rel="noopener noreferrer">
              Abrir etiqueta para imprimir
            </a>
            {etq && etq.avisoImpressao && <p style={S.erro}>{etq.avisoImpressao}</p>}
          </>
        ) : (
          etiquetaPronta && (
            <BotaoAcao estilo={{ ...S.cta, marginTop: 12 }} ocupado={ocupado === 'imprimir'} rotulo="Imprimir etiqueta" rotuloOcupado="Buscando a etiqueta…" onClick={abrirEtiqueta} />
          )
        )}
        {f.status === 'etiqueta' &&
          (f.despachadoEm ? (
            <p style={S.ajuda}>
              Entregue à transportadora em {dataHora(f.despachadoEm)}. A cliente vê “Despachado — aguardando o bip da transportadora” até o Melhor Envio confirmar a postagem.{' '}
              <button style={S.linkRose} disabled={!!ocupado} onClick={() => despachar(true)}>
                Desfazer
              </button>
            </p>
          ) : (
            <BotaoAcao estilo={S.ctaGhost} ocupado={ocupado === 'despachar'} rotulo="Entregue à transportadora" rotuloOcupado="Marcando…" onClick={() => despachar(false)} />
          ))}
        {f.status !== 'entregue' && (
          <BotaoAcao estilo={S.ctaGhost} ocupado={ocupado === 'conferir'} rotulo="Sincronizar rastreio" rotuloOcupado="Sincronizando com o Melhor Envio…" onClick={conferir} />
        )}
        {urlRastreio && (
          <a style={{ ...S.ctaGhost, border: 'none' }} href={urlRastreio} target="_blank" rel="noopener noreferrer">
            Ver no Melhor Rastreio
          </a>
        )}
      </div>
    )}
    </>
  );

  const blocoErro = (
    <>
    {erro && <p style={S.erro} role="alert">{erro}</p>}
    </>
  );

  const blocoCancelar = (
    <>
    {(f.status === 'criado' || f.status === 'aguardando_pagamento') && (
      <div style={{ marginTop: 18 }}>
        <ConfirmarDuplo
          rotulo="Cancelar este link"
          rotuloConfirma="Cancelar o link? A cliente não vai mais conseguir pagar por ele."
          onConfirma={cancelar}
          ocupado={ocupado === 'cancelar'}
        />
      </div>
    )}
    </>
  );

  /* Para quem já pagou, o que importa primeiro é a etiqueta; antes do pagamento, é o link. */
  return (
    <Folha titulo={f.clienteNome} onClose={onClose}>
      <ChipStatus cor={s.cor}>{s.txt}</ChipStatus>

      {f.alerta && f.alerta.texto && <div style={S.caixaErro} role="alert">{f.alerta.texto}</div>}
      {f.etiqueta && f.etiqueta.erro && !etiquetaPronta && (
        <div style={S.caixaErro} role="alert">Última tentativa de etiqueta: {f.etiqueta.erro}</div>
      )}

      {jaPago ? (
        <>
          {blocoGerar}
          {blocoEtiqueta}
          {blocoErro}
          {blocoLink}
          {blocoEntrega}
          {blocoPacote}
        </>
      ) : (
        <>
          {blocoLink}
          {blocoEntrega}
          {blocoPacote}
          {blocoErro}
          {blocoCancelar}
        </>
      )}
    </Folha>
  );
}

/* ── aviso do que ainda falta configurar ─────────────────── */
function Pendencia({ cred, credErro, config, onAjustes, onConexoes }) {
  let texto = '';
  let acao = null;
  if (credErro) {
    texto = credErro;
    acao = ['Tentar de novo', onConexoes];
  } else if (!config.origemCep) {
    texto = 'Falta informar o CEP de onde você envia.';
    acao = ['Abrir Ajustes', onAjustes];
  } else if (cred && !cred.melhorEnvio.configurado) {
    texto = 'Falta conectar o Melhor Envio (calcula o frete e faz a etiqueta).';
    acao = ['Abrir Conexões', onConexoes];
  } else if (cred && config.provedorPagamento !== 'mercadopago' && !cred.asaas.configurado) {
    texto = 'Falta conectar o Asaas (recebe o pagamento no Pix, crédito e débito).';
    acao = ['Abrir Conexões', onConexoes];
  } else if (cred && config.provedorPagamento === 'mercadopago' && !cred.mercadoPago.configurado) {
    texto = 'Falta conectar o Mercado Pago (cobra o frete no Pix).';
    acao = ['Abrir Conexões', onConexoes];
  } else if (cred && cred.melhorEnvio.escoposFaltando && cred.melhorEnvio.escoposFaltando.length) {
    texto = `O token do Melhor Envio não tem todas as permissões (faltam ${cred.melhorEnvio.escoposFaltando.length}).`;
    acao = ['Ver em Conexões', onConexoes];
  } else if (cred && config.provedorPagamento !== 'mercadopago' && !cred.asaas.webhookConfigurado) {
    texto = 'Sem o token do aviso do Asaas, o pagamento só é confirmado por consulta (pode demorar até 30 minutos).';
    acao = ['Abrir Conexões', onConexoes];
  } else if (cred && config.provedorPagamento === 'mercadopago' && !cred.mercadoPago.webhookConfigurado) {
    texto = 'Sem a assinatura do aviso do Mercado Pago, o Pix só é confirmado por consulta (pode demorar até 30 minutos).';
    acao = ['Abrir Conexões', onConexoes];
  } else if (cred && !cred.remetenteDocumentoConfigurado) {
    texto = 'Falta o CPF ou CNPJ de quem envia (a etiqueta exige).';
    acao = ['Abrir Conexões', onConexoes];
  }
  if (!texto) return null;
  return (
    <div style={{ padding: '14px 20px 0' }}>
      <div style={S.caixaAviso}>
        {texto}{' '}
        {acao && (
          <button style={{ ...S.linkRose, color: t.amber }} onClick={acao[1]}>
            {acao[0]}
          </button>
        )}
      </div>
    </div>
  );
}

/* ── tela principal ─────────────────────────────────────── */
function Fretes({ aoPerderLogin, usuario }) {
  const [todos, setFretes] = useState([]);
  // a esteira de fretes não mostra os pagamentos só de peças (eles entram em Pagamentos e Relatórios)
  const fretes = useMemo(() => todos.filter((f) => f.tipo !== 'pecas'), [todos]);
  const [carregou, setCarregou] = useState(false);
  const [semConexao, setSemConexao] = useState(false);
  const [clientes, setClientes] = useState([]);
  const [config, setConfig] = useState(configDoBanco(CONFIG_FRETE_PADRAO));
  const [cred, setCred] = useState(null);
  const [credErro, setCredErro] = useState('');
  const [filtro, setFiltro] = useState('ativos');
  const [folha, setFolha] = useState(null); // { tipo, id?, cliente? }
  const [secao, setSecao] = useState(() => {
    const h = location.hash.replace('#', '');
    return SECOES_DA_LOJA.includes(h) ? h : 'fretes';
  });
  // endereço antigo de Postagens: cai na esteira, filtrando o que falta enviar
  useEffect(() => {
    if (location.hash === '#postagens') setFiltro('embalar');
  }, []);
  const [dados, setDados] = useState({ clientes: [], vendas: [], estampas: [] });
  const [carregouDados, setCarregouDados] = useState(false);
  const [live, setLive] = useState(null);
  const [toast, setToast] = useState(null);
  const [agora, setAgora] = useState(Date.now());
  const anterior = useRef(null);
  const timerToast = useRef(null);
  const acompanhamento = useRef(null);

  const flash = (texto, tipo) => {
    setToast({ texto, tipo });
    clearTimeout(timerToast.current);
    timerToast.current = setTimeout(() => setToast(null), tipo === 'pago' ? 6000 : 2400);
  };

  /* A lista de fretes: o servidor só conta o que mudou desde a última conferência (veja dados.js). */
  useEffect(() => {
    acompanhamento.current = acompanharFretes({
      aoAtualizar: (lista) => {
        const novo = {};
        lista.forEach((f) => {
          novo[f.id] = f.status;
        });
        if (anterior.current) {
          lista.forEach((f) => {
            const antes = anterior.current[f.id];
            if ((antes === 'criado' || antes === 'aguardando_pagamento') && f.status === 'quitado') {
              flash(`${primeiroNome(f.clienteNome)} pagou as peças pelo site!`, 'pago');
              if (navigator.vibrate) navigator.vibrate(200);
            }
            if ((antes === 'criado' || antes === 'aguardando_pagamento') && f.status === 'pago') {
              flash(`${primeiroNome(f.clienteNome)} pagou${f.forma === 'checkout' ? '' : ' o frete'}! Já dá para gerar a etiqueta.`, 'pago');
              if (navigator.vibrate) navigator.vibrate(200);
            }
          });
        }
        anterior.current = novo;
        setFretes(lista);
        setCarregou(true);
        setSemConexao(false);
      },
      aoFalhar: () => setSemConexao(true),
      aoPerderLogin,
    });
    return () => acompanhamento.current.parar();
  }, []);

  /* Depois de uma ação da própria dona (criar, gerar etiqueta, cancelar…), a lista é conferida na hora, sem esperar o relógio. */
  const aoMudar = () => acompanhamento.current && acompanhamento.current.conferirAgora();

  /* Sacolinhas ativas: calculadas no servidor (vendas pagas sem pedido de envio). Recarrega quando os fretes mudam. */
  const [sacolinhas, setSacolinhas] = useState(null);
  const [erroSacolinhas, setErroSacolinhas] = useState('');
  const assinaturaFretes = fretes.map((f) => `${f.id}:${f.status}`).join(',');
  useEffect(() => {
    if (secao !== 'fretes') return undefined;
    let vivo = true;
    chamar('sacolinhasAtivas')
      .then((r) => vivo && (setSacolinhas(r), setErroSacolinhas('')))
      .catch((e) => vivo && setErroSacolinhas(e.message));
    return () => {
      vivo = false;
    };
  }, [secao, assinaturaFretes]);

  const carregarClientes = () => listarClientes().then(setClientes, (e) => e.semLogin && aoPerderLogin());

  /* Vendas e clientes do app da live: Painel, Pagamentos e Relatórios contam com eles. */
  const carregarDados = () =>
    lerDadosDaLive().then(
      (d) => {
        setDados(d);
        setCarregouDados(true);
      },
      (e) => (e.semLogin ? aoPerderLogin() : flash('Não consegui ler as vendas agora.')),
    );
  useEffect(() => {
    if (secao !== 'fretes' && secao !== 'postagens') carregarDados();
  }, [secao]);

  /* Aviso "estamos ao vivo" (as clientes veem na área delas). */
  useEffect(() => {
    const ler = () => statusDaLive().then(setLive, () => {});
    ler();
    const i = setInterval(ler, 60000);
    return () => clearInterval(i);
  }, []);
  const mudarLive = async (aoVivo) => {
    try {
      setLive(await marcarLive(aoVivo));
      flash(aoVivo ? 'Pronto: as clientes veem que você está ao vivo' : 'Aviso de live desligado');
    } catch (e) {
      if (e.semLogin) return aoPerderLogin();
      flash(e.message);
    }
    return undefined;
  };

  const marcarPagas = async (c) => {
    const ops = c.abertas.map((v) => ({ col: 'vendas', id: v.id, op: 'mesclar', dados: { pago: true } }));
    for (let i = 0; i < ops.length; i += 100) await gravarNoApp(ops.slice(i, i + 100));
    await carregarDados();
  };

  useEffect(() => {
    carregarClientes();
    chamar('lerAjustes').then(
      (r) => {
        setConfig(configDoBanco(r));
        // vindo do menu (/fretes.html#ajustes ou #conexoes): abre a janela certa, mas só depois que os ajustes chegaram
        const pedido = location.hash.replace('#', '');
        if (pedido === 'ajustes' || pedido === 'conexoes') {
          setFolha({ tipo: pedido });
          history.replaceState(null, '', location.pathname);
        }
      },
      (e) => (e.semLogin ? aoPerderLogin() : flash('Não consegui abrir os ajustes agora.')),
    );
  }, []);

  const carregarCred = async () => {
    try {
      setCred(await chamar('statusCredenciais'));
      setCredErro('');
    } catch (e) {
      if (e.semLogin) aoPerderLogin();
      else setCredErro(e.message);
    }
  };
  useEffect(() => {
    carregarCred();
  }, []);

  /* Relógio da tela: faz "Pix venceu" aparecer sem recarregar. */
  useEffect(() => {
    const i = setInterval(() => setAgora(Date.now()), 30000);
    return () => clearInterval(i);
  }, []);

  const paraEnviar = fretes.filter((f) => f.status === 'pago').length;
  useEffect(() => {
    document.title = paraEnviar ? `(${paraEnviar}) Fretes · Delas pra Elas` : 'Fretes · Delas pra Elas';
  }, [paraEnviar]);

  const contagem = useMemo(() => {
    const m = {};
    FILTROS.forEach(([id, , fn]) => {
      m[id] = fretes.filter(fn).length;
    });
    m.sacolinhas = sacolinhas ? sacolinhas.clientes.length : 0;
    return m;
  }, [fretes, sacolinhas]);

  const visiveis = useMemo(() => {
    const fn = FILTROS.find((x) => x[0] === filtro)[2];
    return fretes.filter(fn);
  }, [fretes, filtro]);

  const aberto = folha && folha.tipo === 'detalhe' ? fretes.find((f) => f.id === folha.id) : null;

  const ativo = folha && (folha.tipo === 'ajustes' || folha.tipo === 'conexoes') ? folha.tipo : secao;
  const irPara = (id, filtroDaLista) => {
    if (id === 'ajustes' || id === 'conexoes') return setFolha({ tipo: id });
    setFolha(null);
    setSecao(id);
    if (filtroDaLista) setFiltro(FILTRO_ANTIGO[filtroDaLista] || filtroDaLista);
    history.replaceState(null, '', id === 'fretes' ? location.pathname : `#${id}`);
    window.scrollTo(0, 0);
    return undefined;
  };
  const devendo = useMemo(() => situacaoDasClientes(dados, todos).filter((c) => c.faltaCentavos > 0).length, [dados, todos]);
  const avisos = { fretes: fretes.filter((f) => f.status === 'pago' || f.status === 'etiqueta').length, pagamentos: carregouDados ? devendo : 0 };
  const abrirFrete = (id) => setFolha({ tipo: 'detalhe', id });

  return (
    <Moldura pagina="fretes" ativo={ativo} usuario={usuario} avisos={avisos} aoNavegar={irPara}>
    <div style={S.screen}>
      <div class="painel-pagina" style={S.frame}>
        <div style={S.header}>
          <div class="so-celular" style={S.brandRow}>
            <span style={S.brand}>Delas para Elas</span>
            <a style={{ ...S.linkBtn, textDecoration: 'none' }} href="/">
              ‹ Voltar ao app
            </a>
          </div>
          <h1 style={S.titulo}>{TITULOS_DA_LOJA[secao]}</h1>
          <div class="so-celular" style={{ display: 'flex', gap: 18 }}>
            <button style={{ ...S.linkRose, padding: '4px 0' }} onClick={() => setFolha({ tipo: 'ajustes' })}>
              Ajustes
            </button>
            <button style={{ ...S.linkRose, padding: '4px 0' }} onClick={() => setFolha({ tipo: 'conexoes' })}>
              Conexões
            </button>
          </div>
        </div>

        <div class="so-celular" style={{ ...S.chips, paddingTop: 10 }} role="tablist" aria-label="Seções da loja">
          {SECOES_DA_LOJA.map((id) => (
            <button key={id} role="tab" aria-selected={secao === id} style={{ ...S.secaoAba, ...(secao === id ? S.secaoAbaOn : {}) }} onClick={() => irPara(id)}>
              {TITULOS_DA_LOJA[id]}
              {avisos[id] ? ` · ${avisos[id]}` : ''}
            </button>
          ))}
        </div>

        <Pendencia
          cred={cred}
          credErro={credErro}
          config={config}
          onAjustes={() => setFolha({ tipo: 'ajustes' })}
          onConexoes={() => (credErro ? carregarCred() : setFolha({ tipo: 'conexoes' }))}
        />

        {semConexao && (
          <div style={{ ...S.caixaAviso, margin: '12px 20px 0' }} role="status">
            Sem conexão com o servidor agora. Tentando de novo…
          </div>
        )}

        {secao === 'painel' && (
          <PainelLoja fretes={fretes} dados={dados} carregouDados={carregouDados} live={live} onLive={mudarLive} irPara={irPara} abrirFrete={abrirFrete} agora={agora} />
        )}
        {secao === 'pagamentos' && (
          <Pagamentos
            dados={dados}
            fretes={todos}
            carregouDados={carregouDados}
            config={config}
            onCriarLink={(c) => {
              carregarClientes();
              setFolha({ tipo: 'novo', cliente: c });
            }}
            onMarcarPagas={marcarPagas}
            onFlash={flash}
          />
        )}
        {secao === 'relatorios' && <Relatorios dados={dados} fretes={todos} carregouDados={carregouDados} agora={agora} />}
        {secao === 'fretes' && (
          <>
          <ListaDaSemana fretes={fretes} ligada={!!(config.central && config.central.listaSemanal)} agora={agora} onFlash={flash} abrirFrete={abrirFrete} irParaAjustes={() => setFolha({ tipo: 'ajustes' })} />
          <div style={S.esteira} role="tablist" aria-label="Etapas">
            {ESTEIRA.map(([id, nome, ajuda], i) => (
              <button key={id} role="tab" aria-selected={filtro === id} style={{ ...S.etapa, ...(filtro === id ? S.etapaOn : {}) }} onClick={() => setFiltro(filtro === id ? 'ativos' : id)}>
                <span style={S.etapaNumero}>{contagem[id] || 0}</span>
                <span style={S.etapaNome}>{nome}</span>
                <span style={S.etapaAjuda}>{ajuda}</span>
                {i < ESTEIRA.length - 1 && <span style={S.etapaSeta} aria-hidden="true">›</span>}
              </button>
            ))}
          </div>
          <div style={S.chips} role="tablist" aria-label="Filtro">
            {[FILTROS[0], FILTROS[FILTROS.length - 1]].map(([id, nome]) => (
              <button key={id} style={{ ...S.chip, ...(filtro === id ? S.chipOn : {}) }} onClick={() => setFiltro(id)} aria-pressed={filtro === id}>
                {nome} {contagem[id] ? `· ${contagem[id]}` : ''}
              </button>
            ))}
          </div>

          <div style={S.list}>
            {filtro === 'sacolinhas' ? (
              <SacolinhasAtivas dados={sacolinhas} erro={erroSacolinhas} />
            ) : filtro === 'embalar' && carregou && visiveis.length > 0 ? (
              <div style={{ padding: '0 20px' }}>
                {visiveis.map((f) => (
                  <CartaoEmbalar key={f.id} f={f} situacao={situacao(f, agora)} onAbrir={abrirFrete} onFlash={flash} aoMudar={aoMudar} />
                ))}
              </div>
            ) : !carregou ? (
              <div style={S.empty}><p style={S.emptyTxt}>Carregando…</p></div>
            ) : visiveis.length === 0 ? (
              <div style={S.empty}>
                <p style={S.emptyTitle}>{fretes.length === 0 ? 'Nenhum frete ainda' : 'Nada por aqui'}</p>
                <p style={S.emptyTxt}>
                  {fretes.length === 0
                    ? 'Toque em “Novo frete”, escolha a cliente, a caixa e o peso. O link para ela pagar o frete aparece em seguida.'
                    : 'Nenhum frete nesta lista agora.'}
                </p>
              </div>
            ) : (
              filtro === 'ativos'
                ? GRUPOS_ANDAMENTO.map(([status, titulo]) => {
                    const lista = visiveis.filter((f) => f.status === status);
                    if (!lista.length) return null;
                    return (
                      <section key={status} aria-label={titulo}>
                        <h2 style={S.grupoTitulo}>
                          {titulo} <span style={S.grupoConta}>{lista.length}</span>
                        </h2>
                        {lista.map((f) => <CartaoFrete key={f.id} f={f} agora={agora} onAbrir={abrirFrete} />)}
                      </section>
                    );
                  })
                : visiveis.map((f) => <CartaoFrete key={f.id} f={f} agora={agora} onAbrir={abrirFrete} />)
            )}
          </div>
          </>
        )}

        {secao !== 'relatorios' && (
        <div class="painel-doca" style={S.dock}>
          <button
            style={S.cta}
            onClick={() => {
              carregarClientes();
              setFolha({ tipo: 'novo' });
            }}
          >
            Novo frete
          </button>
        </div>
        )}

        {folha && folha.tipo === 'novo' && <SheetNovo clientes={clientes} config={config} clienteInicial={folha.cliente} onClose={() => setFolha(null)} onFlash={flash} aoMudar={aoMudar} />}
        {folha && folha.tipo === 'detalhe' && <SheetDetalhe f={aberto} config={config} onClose={() => setFolha(null)} onFlash={flash} aoMudar={aoMudar} />}
        {folha && folha.tipo === 'ajustes' && (
          <SheetAjustes config={config} onClose={() => setFolha(null)} onFlash={flash} onSalvo={(salvo) => setConfig(configDoBanco(salvo))} aoPerderLogin={aoPerderLogin} />
        )}
        {folha && folha.tipo === 'conexoes' && (
          <SheetConexoes
            config={config}
            cred={cred}
            onClose={() => {
              setFolha(null);
              carregarCred();
            }}
            onCred={setCred}
            onFlash={flash}
          />
        )}

        {toast && <div style={{ ...S.toast, ...(toast.tipo === 'pago' ? S.toastPago : {}) }} role="status">{toast.texto}</div>}
      </div>
    </div>
    </Moldura>
  );
}

/* ── entrada: só a dona, já logada no app da live, vê esta tela ── */
function TelaAviso({ titulo, children, acao }) {
  return (
    <div style={{ ...S.screen, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <div style={{ width: '100%', maxWidth: 340 }}>
        <div style={{ fontFamily: display, fontWeight: 600, fontSize: 34, lineHeight: 1.1, color: t.ink, marginBottom: 8 }}>{titulo}</div>
        <p style={{ fontFamily: sans, fontSize: 15, color: t.inkSoft, lineHeight: 1.5, margin: '0 0 24px' }}>{children}</p>
        {acao || (
          <a style={S.cta} href="/">
            Ir para o app da live
          </a>
        )}
      </div>
    </div>
  );
}

function Root() {
  const [tela, setTela] = useState({ nome: 'abrindo' });

  const verificar = () => {
    setTela({ nome: 'abrindo' });
    quemSou().then(
      (r) => setTela({ nome: !r.usuario ? 'sem-login' : r.usuario.papel !== 'dono' ? 'so-dona' : 'ok', usuario: r.usuario }),
      (e) => setTela({ nome: 'falha', mensagem: e.message }),
    );
  };
  useEffect(verificar, []);

  switch (tela.nome) {
    case 'abrindo':
      return (
        <div style={{ ...S.screen, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <p style={{ color: t.inkSoft, fontSize: 15 }}>Abrindo…</p>
        </div>
      );
    case 'falha':
      return (
        <TelaAviso
          titulo="Fretes"
          acao={
            <button style={S.cta} onClick={verificar}>
              Tentar de novo
            </button>
          }
        >
          {tela.mensagem}
        </TelaAviso>
      );
    case 'sem-login':
      return (
        <TelaAviso titulo="Fretes">
          {tela.expirou ? 'Sua sessão acabou. Entre de novo no app da live e depois volte aqui.' : 'Para ver os fretes, entre primeiro no app da live. Depois é só voltar aqui.'}
        </TelaAviso>
      );
    case 'so-dona':
      return <TelaAviso titulo="Fretes">Só a dona do brechó abre esta tela. Quem é da equipe usa o app da live.</TelaAviso>;
    default:
      return <Fretes usuario={tela.usuario} aoPerderLogin={() => setTela({ nome: 'sem-login', expirou: true })} />;
  }
}

carregarFontes();
createRoot(document.getElementById('app')).render(<Root />);
