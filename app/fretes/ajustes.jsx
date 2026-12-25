import React, { useState, useEffect, useRef } from 'react';
import { t, S, lerNumero, soDigitos, MENSAGEM_LINK_PADRAO, CAIXAS_PADRAO } from './base.js';
import { chamar } from './dados.js';
import { Folha, LinhaCopiavel, BotaoAcao } from './componentes.jsx';

const mascaraCep = (v) => {
  const d = soDigitos(v).slice(0, 8);
  return d.length > 5 ? `${d.slice(0, 5)}-${d.slice(5)}` : d;
};
const paraCampo = (n) => String(n === undefined || n === null ? '' : n).replace('.', ',');

const HORAS_PIX = [
  [60, '1 hora'],
  [360, '6 horas'],
  [720, '12 horas'],
  [1440, '24 horas (recomendado)'],
  [2880, '2 dias'],
  [4320, '3 dias'],
];

/* https em qualquer domínio; http só para teste no próprio computador (localhost) ou na rede local. */
const SITE_OK = /^(https:\/\/[A-Za-z0-9.-]+|http:\/\/(localhost|127\.0\.0\.1|192\.168\.\d{1,3}\.\d{1,3}|10\.\d{1,3}\.\d{1,3}\.\d{1,3}|172\.(1[6-9]|2\d|3[01])\.\d{1,3}\.\d{1,3}))(:\d+)?$/;

const DIAS_DA_SEMANA = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
const AGENDA_PADRAO = {
  abertura: { dia: 3, hora: '15:00' },
  fechamento: { dia: 1, hora: '12:00' },
  divulgacao: { dia: 2, hora: '21:00' },
  pagamento: { dia: 3, hora: '12:00' },
  coleta: { dia: 3, hora: '14:00' },
};

function Campo({ rotulo, ajuda, children }) {
  return (
    <>
      <label style={S.label}>{rotulo}</label>
      {children}
      {ajuda && <p style={S.ajuda}>{ajuda}</p>}
    </>
  );
}

function Interruptor({ ligado, onMudar, titulo, ajuda }) {
  return (
    <button
      style={{ display: 'flex', gap: 11, alignItems: 'flex-start', width: '100%', background: 'none', border: 'none', padding: '16px 0 0', fontSize: 15, color: t.ink, textAlign: 'left', fontFamily: 'inherit' }}
      onClick={() => onMudar(!ligado)}
      role="switch"
      aria-checked={ligado}
    >
      <span
        style={{
          width: 22, height: 22, borderRadius: 6, border: `1.5px solid ${ligado ? t.rose : t.line}`, background: ligado ? t.rose : t.surface,
          color: '#fff', fontSize: 13, lineHeight: '20px', textAlign: 'center', flexShrink: 0,
        }}
      >
        {ligado ? '✓' : ''}
      </span>
      <span>
        {titulo}
        {ajuda && <span style={{ display: 'block', fontSize: 13, color: t.inkSoft, marginTop: 3, lineHeight: 1.4 }}>{ajuda}</span>}
      </span>
    </button>
  );
}

/* ── Ajustes: caixas, CEP de origem, quem envia ──────────── */
export function SheetAjustes({ config, onClose, onFlash, onSalvo, aoPerderLogin }) {
  const [d, setD] = useState(() => ({
    origemCep: mascaraCep(config.origemCep),
    caixas: config.caixas.map((c) => ({ id: c.id, nome: c.nome, altura: paraCampo(c.altura), largura: paraCampo(c.largura), comprimento: paraCampo(c.comprimento) })),
    transportadoras: config.transportadoras.join(', '),
    mostrarOutras: !!config.mostrarOutras,
    pixMin: config.pixValidadeMin,
    provedorPagamento: config.provedorPagamento === 'mercadopago' ? 'mercadopago' : 'asaas',
    formaPagamento: config.formaPagamento === 'pix' ? 'pix' : 'checkout',
    parcelasMax: String(config.parcelasMax || 3),
    parcelasAPartirDe: paraCampo(config.parcelasAPartirDe === undefined ? 120 : config.parcelasAPartirDe),
    siteUrl: config.siteUrl || '',
    etiquetaPublica: config.etiquetaPublica !== false,
    naoComercial: config.naoComercial !== false,
    valorDeclaradoPadrao: paraCampo(config.valorDeclaradoPadrao),
    conteudoPadrao: config.conteudoPadrao || '',
    remetente: { ...config.remetente },
    mensagemLink: config.mensagemLink || MENSAGEM_LINK_PADRAO,
    central: {
      ativa: !config.central || config.central.ativa !== false,
      caixaId: (config.central && config.central.caixaId) || '',
      pesoBaseKg: paraCampo(config.central ? config.central.pesoBaseKg : 0.2),
      pesoPorPecaKg: paraCampo(config.central ? config.central.pesoPorPecaKg : 0.3),
      emailDe: (config.central && config.central.emailDe) || '',
      instagram: (config.central && config.central.instagram) || '',
      listaSemanal: !!(config.central && config.central.listaSemanal),
      agenda: { ...AGENDA_PADRAO, ...((config.central && config.central.agenda) || {}) },
    },
  }));
  const [erro, setErro] = useState('');
  const [salvando, setSalvando] = useState(false);
  const mudarCentral = (campo, valor) => {
    setD((x) => ({ ...x, central: { ...x.central, [campo]: valor } }));
    setErro('');
  };

  const mudar = (campo, valor) => {
    setD((x) => ({ ...x, [campo]: valor }));
    setErro('');
  };
  const mudarRem = (campo, valor) => {
    setD((x) => ({ ...x, remetente: { ...x.remetente, [campo]: valor } }));
    setErro('');
  };
  const mudarCaixa = (i, campo, valor) => {
    setD((x) => ({ ...x, caixas: x.caixas.map((c, k) => (k === i ? { ...c, [campo]: valor } : c)) }));
    setErro('');
  };
  const novaCaixa = () => {
    setD((x) => ({
      ...x,
      caixas: [...x.caixas, { id: `c${Date.now().toString(36)}`, nome: `Caixa ${x.caixas.length + 1}`, altura: '', largura: '', comprimento: '' }],
    }));
  };
  const tirarCaixa = (i) => {
    setD((x) => (x.caixas.length <= 1 ? x : { ...x, caixas: x.caixas.filter((_, k) => k !== i) }));
  };

  const opcoesPix = HORAS_PIX.some((h) => h[0] === d.pixMin) ? HORAS_PIX : [...HORAS_PIX, [d.pixMin, `${Math.round(d.pixMin / 60)} horas`]].sort((a, b) => a[0] - b[0]);

  const faltaParaEtiqueta = [
    ['nome', 'nome'], ['telefone', 'telefone'], ['email', 'e-mail'], ['cep', 'CEP'], ['endereco', 'rua'], ['numero', 'número'], ['bairro', 'bairro'], ['cidade', 'cidade'], ['uf', 'estado'],
  ]
    .filter(([k]) => {
      const v = String(d.remetente[k] || '');
      if (k === 'cep') return soDigitos(v).length !== 8;
      if (k === 'telefone') return ![10, 11].includes(soDigitos(v).length);
      return !v.trim();
    })
    .map(([, nome]) => nome);

  const salvar = async () => {
    const cep = soDigitos(d.origemCep);
    if (cep && cep.length !== 8) return setErro('O CEP de origem precisa ter 8 números.');

    const caixas = [];
    for (let i = 0; i < d.caixas.length; i += 1) {
      const c = d.caixas[i];
      const altura = lerNumero(c.altura);
      const largura = lerNumero(c.largura);
      const comprimento = lerNumero(c.comprimento);
      const medidasOk = [altura, largura, comprimento].every((n) => Number.isFinite(n) && n >= 0.5 && n <= 105);
      if (!medidasOk) return setErro(`Caixa “${c.nome || i + 1}”: confira as medidas (cada uma entre 0,5 e 105 cm).`);
      caixas.push({ id: c.id, nome: (c.nome || '').trim() || `Caixa ${i + 1}`, altura, largura, comprimento });
    }

    const transportadoras = d.transportadoras.split(',').map((s) => s.trim()).filter(Boolean);
    if (!transportadoras.length) return setErro('Escreva ao menos uma transportadora (ex.: Correios, Jadlog).');

    const site = d.siteUrl.trim().replace(/\/+$/, '');
    if (site && !SITE_OK.test(site)) return setErro('O endereço do site deve começar com https:// e não ter nada depois do nome (ex.: https://delas-fretes.seu-usuario.workers.dev). Só para teste no seu computador vale http://localhost:8787.');

    const declarado = lerNumero(d.valorDeclaradoPadrao);
    if (!Number.isFinite(declarado) || declarado < 1 || declarado > 10000) return setErro('O valor declarado padrão deve ficar entre R$ 1 e R$ 10.000.');

    const pesoBase = lerNumero(d.central.pesoBaseKg);
    const pesoPeca = lerNumero(d.central.pesoPorPecaKg);
    if (!Number.isFinite(pesoBase) || pesoBase < 0 || pesoBase > 30) return setErro('Área das clientes: o peso da caixa vazia vai de 0 a 30 kg.');
    if (!Number.isFinite(pesoPeca) || pesoPeca < 0.01 || pesoPeca > 30) return setErro('Área das clientes: o peso por peça vai de 0,01 a 30 kg.');
    const emailDe = d.central.emailDe.trim();
    if (emailDe && !/^(?:[^<>@\r\n"]{1,60} <[^\s@<>]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}>|[^\s@<>]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,})$/.test(emailDe)) {
      return setErro('Área das clientes: o remetente do e-mail fica assim: Delas pra Elas <acesso@seudominio.com.br>');
    }

    const r = d.remetente;
    const uf = String(r.uf || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 2);
    const payload = {
      origemCep: cep,
      caixas,
      transportadoras,
      mostrarOutras: d.mostrarOutras,
      pixValidadeMin: d.pixMin,
      provedorPagamento: d.provedorPagamento,
      formaPagamento: d.formaPagamento,
      parcelasMax: Number(d.parcelasMax),
      parcelasAPartirDe: lerNumero(d.parcelasAPartirDe),
      siteUrl: site,
      etiquetaPublica: d.etiquetaPublica,
      naoComercial: d.naoComercial,
      valorDeclaradoPadrao: declarado,
      conteudoPadrao: d.conteudoPadrao.trim() || 'Roupas',
      remetente: {
        nome: (r.nome || '').trim(),
        telefone: soDigitos(r.telefone),
        email: (r.email || '').trim(),
        cep: soDigitos(r.cep),
        endereco: (r.endereco || '').trim(),
        numero: (r.numero || '').trim(),
        complemento: (r.complemento || '').trim(),
        bairro: (r.bairro || '').trim(),
        cidade: (r.cidade || '').trim(),
        uf,
      },
      mensagemLink: d.mensagemLink.trim() || MENSAGEM_LINK_PADRAO,
      central: { ...(config.central || {}), listaSemanal: d.central.listaSemanal, agenda: d.central.agenda, ativa: d.central.ativa, caixaId: d.central.caixaId, pesoBaseKg: pesoBase, pesoPorPecaKg: pesoPeca, emailDe, instagram: d.central.instagram.trim() },
    };

    setSalvando(true);
    try {
      onSalvo(await chamar('salvarAjustes', payload));
      onFlash('Ajustes salvos');
      onClose();
    } catch (e) {
      if (e.semLogin) return aoPerderLogin();
      setErro(e.message);
    }
    setSalvando(false);
  };

  return (
    <Folha titulo="Ajustes dos fretes" onClose={onClose}>
      <Campo rotulo="CEP de onde você envia" ajuda="O frete é calculado a partir deste CEP até o CEP da cliente.">
        <input style={S.input} inputMode="numeric" placeholder="00000-000" value={d.origemCep} onChange={(e) => mudar('origemCep', mascaraCep(e.target.value))} />
      </Campo>

      <div style={S.bloco}>
        <p style={S.blocoTitulo}>Caixas (medidas fixas)</p>
        <p style={{ ...S.ajuda, margin: '0 0 8px' }}>Na hora de criar o frete você escolhe uma destas e digita só o peso.</p>
        {d.caixas.map((c, i) => (
          <div key={c.id} style={{ borderTop: i ? `1px solid ${t.line}` : 'none', paddingTop: i ? 12 : 0, marginTop: i ? 12 : 0 }}>
            <input style={S.input} value={c.nome} placeholder="Nome da caixa" onChange={(e) => mudarCaixa(i, 'nome', e.target.value)} aria-label={`Nome da caixa ${i + 1}`} />
            <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
              {[['comprimento', 'Comprim. (cm)'], ['largura', 'Largura (cm)'], ['altura', 'Altura (cm)']].map(([campo, rot]) => (
                <div key={campo} style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 12, color: t.inkSoft, marginBottom: 4 }}>{rot}</div>
                  <input style={{ ...S.input, padding: '11px 10px' }} inputMode="decimal" value={c[campo]} onChange={(e) => mudarCaixa(i, campo, e.target.value)} aria-label={`${rot} da caixa ${i + 1}`} />
                </div>
              ))}
            </div>
            {d.caixas.length > 1 && (
              <button style={{ ...S.linkBtn, color: t.rose, paddingLeft: 0 }} onClick={() => tirarCaixa(i)}>
                Remover esta caixa
              </button>
            )}
          </div>
        ))}
        <button style={{ ...S.ctaGhost, marginTop: 14 }} onClick={novaCaixa}>
          Adicionar caixa
        </button>
        <button style={{ ...S.linkBtn, paddingLeft: 0 }} onClick={() => setD((x) => ({ ...x, caixas: CAIXAS_PADRAO.map((c) => ({ id: c.id, nome: c.nome, altura: paraCampo(c.altura), largura: paraCampo(c.largura), comprimento: paraCampo(c.comprimento) })) }))}>
          Voltar às caixas de exemplo
        </button>
      </div>

      <Campo rotulo="Transportadoras mostradas à cliente" ajuda="Separe por vírgula. Fica só o que você usa; normalmente Correios e Jadlog.">
        <input style={S.input} value={d.transportadoras} onChange={(e) => mudar('transportadoras', e.target.value)} />
      </Campo>
      <Interruptor ligado={d.mostrarOutras} onMudar={(v) => mudar('mostrarOutras', v)} titulo="Mostrar também outras transportadoras" ajuda="Se desligado, só aparecem as de cima." />

      <Campo
        rotulo="Quem recebe o pagamento"
        ajuda="Asaas: a cliente abre a fatura do Asaas e escolhe Pix, cartão de crédito ou débito; as peças podem ir junto com o frete. Mercado Pago: a versão anterior (Pix ou página do Mercado Pago). Links já enviados continuam no provedor em que foram criados."
      >
        <div style={S.segmento} role="group" aria-label="Quem recebe o pagamento">
          {[['asaas', 'Asaas'], ['mercadopago', 'Mercado Pago']].map(([v, nome]) => (
            <button key={v} style={{ ...S.segBtn, ...(d.provedorPagamento === v ? S.segOn : {}) }} onClick={() => mudar('provedorPagamento', v)} aria-pressed={d.provedorPagamento === v}>
              {nome}
            </button>
          ))}
        </div>
      </Campo>
      {d.provedorPagamento === 'mercadopago' && (
        <>
          <Campo
            rotulo="Como a cliente paga"
            ajuda="Página do Mercado Pago: a cliente escolhe Pix, cartão de crédito (à vista ou parcelado) ou débito, e pode pagar as peças junto com o frete. Só Pix: cobra apenas o frete, com o QR Code aqui no link. Links com peças sempre usam a página do Mercado Pago."
          >
            <div style={S.segmento} role="group" aria-label="Como a cliente paga">
              {[['checkout', 'Pix, crédito e débito'], ['pix', 'Só Pix (só frete)']].map(([v, nome]) => (
                <button key={v} style={{ ...S.segBtn, ...(d.formaPagamento === v ? S.segOn : {}) }} onClick={() => mudar('formaPagamento', v)} aria-pressed={d.formaPagamento === v}>
                  {nome}
                </button>
              ))}
            </div>
          </Campo>
          <Campo
            rotulo="Parcelas no cartão de crédito (até)"
            ajuda="Para parcelar SEM acréscimo para a cliente, ative “parcelamento sem juros” na sua conta do Mercado Pago (você escolhe quantas vezes). Aqui você só limita o máximo que a página oferece."
          >
            <select style={S.input} value={d.parcelasMax} onChange={(e) => mudar('parcelasMax', e.target.value)}>
              {[1, 2, 3, 4, 5, 6, 8, 10, 12].map((n) => (
                <option key={n} value={String(n)}>{n === 1 ? 'Só à vista' : `${n}x`}</option>
              ))}
            </select>
          </Campo>
          <Campo rotulo="Parcelar só a partir de (R$)" ajuda="Abaixo desse total do pedido a página oferece apenas pagamento à vista. Exemplo: 120.">
            <input style={S.input} inputMode="decimal" value={d.parcelasAPartirDe} onChange={(e) => mudar('parcelasAPartirDe', e.target.value)} />
          </Campo>
        </>
      )}
      {d.provedorPagamento === 'asaas' && (
        <p style={S.ajuda}>
          No Asaas, as formas de pagamento e o parcelamento no cartão seguem o que estiver habilitado na sua conta do Asaas; esta tela não controla as parcelas. O link vale até o fim do dia do vencimento (o Asaas trabalha com dias).
        </p>
      )}

      <Campo rotulo="Quanto tempo o link de pagamento fica valendo" ajuda="Depois disso a cliente gera outro pagamento pelo mesmo link.">
        <select style={S.input} value={d.pixMin} onChange={(e) => mudar('pixMin', Number(e.target.value))}>
          {opcoesPix.map(([min, nome]) => (
            <option key={min} value={min}>{nome}</option>
          ))}
        </select>
      </Campo>

      <Campo
        rotulo="Endereço do seu site"
        ajuda="Igual aparece no navegador, começando com https://. Vai nos links da cliente e é por ele que o Asaas (ou o Mercado Pago) avisa quando o pagamento cai."
      >
        <input style={S.input} inputMode="url" autoCapitalize="none" placeholder="https://delas-fretes.seu-usuario.workers.dev" value={d.siteUrl} onChange={(e) => mudar('siteUrl', e.target.value)} />
      </Campo>
      {window.location.protocol === 'https:' && d.siteUrl.trim().replace(/\/+$/, '') !== window.location.origin && (
        <button style={S.linkRose} onClick={() => mudar('siteUrl', window.location.origin)}>
          Usar {window.location.origin}
        </button>
      )}

      <div style={S.bloco}>
        <p style={S.blocoTitulo}>Quem envia (vai na etiqueta)</p>
        <p style={{ ...S.ajuda, margin: '0 0 4px' }}>O CPF ou CNPJ fica em Conexões, guardado só no servidor.</p>
        <label style={{ ...S.label, marginTop: 10 }}>Nome (ou loja)</label>
        <input style={S.input} value={d.remetente.nome || ''} onChange={(e) => mudarRem('nome', e.target.value)} />
        <label style={S.label}>WhatsApp com DDD</label>
        <input style={S.input} type="tel" inputMode="tel" value={d.remetente.telefone || ''} onChange={(e) => mudarRem('telefone', e.target.value)} />
        <label style={S.label}>E-mail</label>
        <input style={S.input} type="email" inputMode="email" autoCapitalize="none" value={d.remetente.email || ''} onChange={(e) => mudarRem('email', e.target.value)} />
        <label style={S.label}>CEP</label>
        <input style={S.input} inputMode="numeric" value={d.remetente.cep ? mascaraCep(d.remetente.cep) : ''} onChange={(e) => mudarRem('cep', mascaraCep(e.target.value))} />
        <label style={S.label}>Rua</label>
        <input style={S.input} value={d.remetente.endereco || ''} onChange={(e) => mudarRem('endereco', e.target.value)} />
        <div style={{ display: 'flex', gap: 8 }}>
          <div style={{ flex: '0 0 34%' }}>
            <label style={S.label}>Número</label>
            <input style={S.input} value={d.remetente.numero || ''} onChange={(e) => mudarRem('numero', e.target.value)} />
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <label style={S.label}>Complemento</label>
            <input style={S.input} value={d.remetente.complemento || ''} onChange={(e) => mudarRem('complemento', e.target.value)} />
          </div>
        </div>
        <label style={S.label}>Bairro</label>
        <input style={S.input} value={d.remetente.bairro || ''} onChange={(e) => mudarRem('bairro', e.target.value)} />
        <div style={{ display: 'flex', gap: 8 }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <label style={S.label}>Cidade</label>
            <input style={S.input} value={d.remetente.cidade || ''} onChange={(e) => mudarRem('cidade', e.target.value)} />
          </div>
          <div style={{ flex: '0 0 26%' }}>
            <label style={S.label}>UF</label>
            <input style={S.input} maxLength={2} autoCapitalize="characters" value={d.remetente.uf || ''} onChange={(e) => mudarRem('uf', e.target.value.toUpperCase())} />
          </div>
        </div>
        {faltaParaEtiqueta.length > 0 && <div style={S.caixaAviso}>Para gerar etiquetas ainda falta: {faltaParaEtiqueta.join(', ')}.</div>}
      </div>

      <div style={S.bloco}>
        <p style={S.blocoTitulo}>Padrões do envio</p>
        <label style={{ ...S.label, marginTop: 4 }}>Valor declarado padrão (R$)</label>
        <input style={S.input} inputMode="decimal" value={d.valorDeclaradoPadrao} onChange={(e) => mudar('valorDeclaradoPadrao', e.target.value)} />
        <label style={S.label}>Conteúdo que aparece na etiqueta</label>
        <input style={S.input} value={d.conteudoPadrao} maxLength={80} onChange={(e) => mudar('conteudoPadrao', e.target.value)} />
        <Interruptor ligado={d.naoComercial} onMudar={(v) => mudar('naoComercial', v)} titulo="Enviar como remessa sem nota fiscal" ajuda="Para vendas de pessoa física (brechó). Desligue se você emite nota." />
        <Interruptor ligado={d.etiquetaPublica} onMudar={(v) => mudar('etiquetaPublica', v)} titulo="Link da etiqueta abre sem entrar no Melhor Envio" ajuda="Facilita imprimir pelo celular. Quem tiver o link consegue ver a etiqueta, então não compartilhe." />
      </div>

      <div style={S.bloco}>
        <p style={S.blocoTitulo}>Área das clientes (Minha central)</p>
        <p style={{ ...S.ajuda, margin: '0 0 4px' }}>
          A cliente entra em {(d.siteUrl.trim().replace(/\/+$/, '') || window.location.origin) + '/minha-central'} com o e-mail do cadastro, vê as peças das lives e pede o frete sozinha. O login (Google e e-mail) se liga em Conexões.
        </p>
        <Interruptor
          ligado={d.central.ativa}
          onMudar={(v) => mudarCentral('ativa', v)}
          titulo="A cliente pode pedir o frete pela central"
          ajuda="Desligado: ela só vê as compras e os envios; o link do frete continua saindo por você."
        />
        <label style={S.label}>Caixa usada quando a cliente pede</label>
        <select style={S.input} value={d.central.caixaId} onChange={(e) => mudarCentral('caixaId', e.target.value)}>
          <option value="">A primeira da lista</option>
          {d.caixas.map((c) => (
            <option key={c.id} value={c.id}>{c.nome}</option>
          ))}
        </select>
        <div style={{ display: 'flex', gap: 10 }}>
          <div style={{ flex: 1 }}>
            <label style={S.label}>Peso da caixa vazia (kg)</label>
            <input style={S.input} inputMode="decimal" value={d.central.pesoBaseKg} onChange={(e) => mudarCentral('pesoBaseKg', e.target.value)} />
          </div>
          <div style={{ flex: 1 }}>
            <label style={S.label}>Peso por peça (kg)</label>
            <input style={S.input} inputMode="decimal" value={d.central.pesoPorPecaKg} onChange={(e) => mudarCentral('pesoPorPecaKg', e.target.value)} />
          </div>
        </div>
        <p style={S.ajuda}>O frete é cotado com caixa vazia + peso por peça × número de peças.</p>
        <Interruptor
          ligado={d.central.listaSemanal}
          onMudar={(v) => mudarCentral('listaSemanal', v)}
          titulo="Envios por lista da semana"
          ajuda="Os pedidos de envio entram na lista da semana. A cliente só vê a cotação e paga o frete na divulgação; a etiqueta sai sozinha quando ela paga."
        />
        {d.central.listaSemanal && (
          <>
            <p style={{ ...S.ajuda, marginTop: 10 }}>Agenda de toda semana (horário de Brasília). Dá para mudar as datas de uma semana só em Fretes e postagens.</p>
            {[
              ['abertura', 'Abertura dos pedidos de envio'],
              ['fechamento', 'Fechamento da lista'],
              ['divulgacao', 'Divulgação das cotações'],
              ['pagamento', 'Pagamento do frete até'],
              ['coleta', 'Coleta'],
            ].map(([k, rotulo]) => (
              <div key={k}>
                <label style={S.label}>{rotulo}</label>
                <div style={{ display: 'flex', gap: 10 }}>
                  <select style={{ ...S.input, flex: 1 }} aria-label={`${rotulo}: dia`} value={d.central.agenda[k].dia} onChange={(e) => mudarCentral('agenda', { ...d.central.agenda, [k]: { ...d.central.agenda[k], dia: Number(e.target.value) } })}>
                    {DIAS_DA_SEMANA.map((nome, i) => (
                      <option key={i} value={i}>{nome}</option>
                    ))}
                  </select>
                  <input type="time" style={{ ...S.input, width: 130 }} aria-label={`${rotulo}: hora`} value={d.central.agenda[k].hora} onChange={(e) => mudarCentral('agenda', { ...d.central.agenda, [k]: { ...d.central.agenda[k], hora: e.target.value || d.central.agenda[k].hora } })} />
                </div>
              </div>
            ))}
          </>
        )}
        <label style={S.label}>Quem assina o e-mail do código de entrada</label>
        <input style={S.input} autoCapitalize="none" spellCheck={false} placeholder="Delas pra Elas <acesso@seudominio.com.br>" value={d.central.emailDe} onChange={(e) => mudarCentral('emailDe', e.target.value)} />
        <p style={S.ajuda}>Precisa ser de um domínio verificado no Resend (Conexões).</p>
        <label style={S.label}>Instagram da loja</label>
        <input style={S.input} autoCapitalize="none" spellCheck={false} placeholder="@delasparaelas" value={d.central.instagram} onChange={(e) => mudarCentral('instagram', e.target.value)} />
        <p style={S.ajuda}>Quando você avisar que está ao vivo, as clientes ganham um botão “Assistir” que abre este perfil.</p>
      </div>

      <Campo rotulo="Mensagem que acompanha o link" ajuda="Use {nome} para o nome da cliente e {link} para o endereço do link.">
        <textarea style={{ ...S.textarea, height: 110 }} value={d.mensagemLink} onChange={(e) => mudar('mensagemLink', e.target.value)} />
      </Campo>
      <button style={{ ...S.linkBtn, paddingLeft: 0 }} onClick={() => mudar('mensagemLink', MENSAGEM_LINK_PADRAO)}>
        Voltar ao texto original
      </button>

      {erro && <p style={S.erro} role="alert">{erro}</p>}
      <BotaoAcao estilo={{ ...S.cta, marginTop: 18 }} ocupado={salvando} rotulo="Salvar ajustes" rotuloOcupado="Salvando…" onClick={salvar} />
    </Folha>
  );
}

/* ── Conexões: Melhor Envio, Asaas e Mercado Pago ─────────── */
function Selo({ ok, children }) {
  return (
    <span style={{ display: 'inline-block', fontSize: 12, padding: '3px 9px', borderRadius: 20, background: ok ? t.greenSoft : t.amberSoft, color: ok ? t.green : t.amber }}>
      {children}
    </span>
  );
}

export function SheetConexoes({ config, cred, onClose, onCred, onFlash }) {
  const [status, setStatus] = useState(cred);
  const [erro, setErro] = useState('');
  const [ambiente, setAmbiente] = useState(cred ? cred.melhorEnvio.ambiente : 'sandbox');
  const [meToken, setMeToken] = useState('');
  const [meEmail, setMeEmail] = useState(cred ? cred.melhorEnvio.emailContato || '' : '');
  const [mpToken, setMpToken] = useState('');
  const [mpSegredo, setMpSegredo] = useState('');
  const [asChave, setAsChave] = useState('');
  const [asToken, setAsToken] = useState('');
  const [documento, setDocumento] = useState('');
  const [gId, setGId] = useState('');
  const [gSegredo, setGSegredo] = useState('');
  const [resendChave, setResendChave] = useState('');
  const [ocupado, setOcupado] = useState('');
  const [teste, setTeste] = useState(null);
  const resultadoRef = useRef(null);

  // O resultado do teste aparece no fim da janela: leva a tela até ele.
  useEffect(() => {
    if (teste && resultadoRef.current && resultadoRef.current.scrollIntoView) resultadoRef.current.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [teste]);

  useEffect(() => {
    if (cred) return;
    chamar('statusCredenciais')
      .then((s) => {
        setStatus(s);
        onCred(s);
        setAmbiente(s.melhorEnvio.ambiente);
        setMeEmail(s.melhorEnvio.emailContato || '');
      })
      .catch((e) => setErro(e.message));
  }, []);

  const webhook = `${(config.siteUrl || window.location.origin).replace(/\/+$/, '')}/api/mp/webhook`;
  const me = status && status.melhorEnvio;
  const mp = status && status.mercadoPago;
  const as = status && status.asaas;
  const webhookAsaas = `${(config.siteUrl || window.location.origin).replace(/\/+$/, '')}/api/asaas/webhook`;
  const origemDoSite = (config.siteUrl || window.location.origin).replace(/\/+$/, '');
  const gg = status && status.google;
  const rs = status && status.resend;

  const salvar = async () => {
    const entrada = { melhorEnvio: { ambiente }, mercadoPago: {}, asaas: {} };
    if (meToken.trim()) entrada.melhorEnvio.token = meToken;
    if (meEmail.trim()) entrada.melhorEnvio.emailContato = meEmail.trim();
    if (mpToken.trim()) entrada.mercadoPago.accessToken = mpToken;
    if (mpSegredo.trim()) entrada.mercadoPago.webhookSecret = mpSegredo;
    if (asChave.trim()) entrada.asaas.apiKey = asChave;
    if (asToken.trim()) entrada.asaas.webhookToken = asToken;
    if (documento.trim()) entrada.remetenteDocumento = documento;
    if (gId.trim() || gSegredo.trim()) entrada.google = { clientId: gId.trim(), clientSecret: gSegredo.trim() };
    if (resendChave.trim()) entrada.resend = { apiKey: resendChave.trim() };
    const novo = await chamar('salvarCredenciais', entrada);
    // Os segredos digitados saem da tela assim que o servidor guarda.
    setMeToken('');
    setMpToken('');
    setMpSegredo('');
    setAsChave('');
    setAsToken('');
    setDocumento('');
    setGId('');
    setGSegredo('');
    setResendChave('');
    setStatus(novo);
    onCred(novo);
    return novo;
  };

  const rodar = async (qual, fn) => {
    if (ocupado) return;
    setOcupado(qual);
    setErro('');
    try {
      await fn();
    } catch (e) {
      setErro(e.message);
    }
    setOcupado('');
  };

  const salvarETestar = () =>
    rodar('salvar', async () => {
      await salvar();
      setTeste(await chamar('testarConexoes'));
      onFlash('Salvo');
    });
  const soTestar = () =>
    rodar('testar', async () => {
      setTeste(await chamar('testarConexoes'));
    });
  const remover = (chave, aviso) =>
    rodar('remover', async () => {
      const novo = await chamar('salvarCredenciais', { remover: [chave] });
      setStatus(novo);
      onCred(novo);
      setTeste(null);
      onFlash(aviso);
    });

  const venceLogo = me && me.expiraEm && me.expiraEm - Date.now() < 7 * 86400000;

  return (
    <Folha titulo="Conexões" onClose={onClose}>
      <p style={{ ...S.subtitulo, lineHeight: 1.5 }}>
        Aqui você liga o Melhor Envio (frete e etiqueta) e o Asaas ou o Mercado Pago (recebimento do pagamento). Os códigos ficam guardados só no servidor:
        depois de salvar, eles não voltam para a tela.
      </p>
      {!status && !erro && <p style={S.ajuda}>Carregando…</p>}

      <div style={S.bloco}>
        <p style={S.blocoTitulo}>Melhor Envio</p>
        {me && (
          <div style={{ marginBottom: 6 }}>
            <Selo ok={me.configurado}>{me.configurado ? `Token salvo ${me.final}` : 'Sem token'}</Selo>{' '}
            {me.expiraEm && <Selo ok={!venceLogo}>vence em {new Date(me.expiraEm).toLocaleDateString('pt-BR')}</Selo>}
          </div>
        )}
        {venceLogo && <div style={S.caixaAviso}>O token está perto de vencer. Gere outro no Melhor Envio e cole aqui.</div>}
        {me && me.escoposFaltando && me.escoposFaltando.length > 0 && (
          <div style={S.caixaErro}>
            Faltam permissões neste token: <strong>{me.escoposFaltando.join(', ')}</strong>. Gere um token novo marcando todas.
          </div>
        )}
        <label style={{ ...S.label, marginTop: 10 }}>Ambiente</label>
        <div style={S.segmento} role="group" aria-label="Ambiente do Melhor Envio">
          {[['sandbox', 'Teste (sandbox)'], ['producao', 'Produção (valendo)']].map(([v, nome]) => (
            <button key={v} style={{ ...S.segBtn, ...(ambiente === v ? S.segOn : {}) }} onClick={() => setAmbiente(v)} aria-pressed={ambiente === v}>
              {nome}
            </button>
          ))}
        </div>
        <p style={S.ajuda}>Comece no teste: o token do teste só funciona no teste e o de produção só na produção.</p>
        <label style={S.label}>Token de acesso {me && me.configurado ? '(deixe vazio para manter o atual)' : ''}</label>
        <textarea
          style={{ ...S.textarea, height: 84, fontFamily: 'ui-monospace, Menlo, monospace', fontSize: 12 }}
          value={meToken}
          onChange={(e) => setMeToken(e.target.value)}
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="none"
          spellCheck={false}
          placeholder="Cole o token inteiro"
        />
        <label style={S.label}>E-mail de contato do aplicativo</label>
        <input style={S.input} type="email" inputMode="email" autoCapitalize="none" value={meEmail} onChange={(e) => setMeEmail(e.target.value)} placeholder="o mesmo e-mail do cadastro no Melhor Envio" />
        <p style={S.ajuda}>
          Permissões que o token precisa ter: {status ? status.escoposNecessarios.join(', ') : 'shipping-calculate, cart-read, cart-write, shipping-checkout, shipping-generate, shipping-print, shipping-tracking, orders-read'}.
          Para gerar etiqueta, ainda é preciso ter saldo na carteira do Melhor Envio.
        </p>
        {me && me.configurado && (
          <button style={{ ...S.linkBtn, paddingLeft: 0, color: t.rose }} onClick={() => remover('melhorEnvioToken', 'Token do Melhor Envio removido')}>
            Remover o token salvo
          </button>
        )}
      </div>

      <div style={S.bloco}>
        <p style={S.blocoTitulo}>Asaas (Pix, crédito e débito)</p>
        {as && (
          <div style={{ marginBottom: 6 }}>
            <Selo ok={as.configurado}>{as.configurado ? `Chave salva ${as.final}` : 'Sem chave'}</Selo>{' '}
            {as.configurado && <Selo ok={as.ambiente === 'producao'}>{as.ambiente === 'producao' ? 'produção' : 'teste (sandbox)'}</Selo>}{' '}
            <Selo ok={as.webhookConfigurado}>{as.webhookConfigurado ? 'aviso automático ligado' : 'sem aviso automático'}</Selo>
          </div>
        )}
        {as && as.provedorAtivo !== 'asaas' && <div style={S.caixaAviso}>O Asaas está salvo, mas o provedor ativo em Ajustes é o Mercado Pago.</div>}
        <label style={{ ...S.label, marginTop: 10 }}>Chave da API {as && as.configurado ? '(deixe vazio para manter a atual)' : ''}</label>
        <input
          style={S.input}
          type="password"
          autoComplete="new-password"
          autoCapitalize="none"
          spellCheck={false}
          value={asChave}
          onChange={(e) => setAsChave(e.target.value)}
          placeholder="$aact_prod_… ou $aact_hmlg_…"
        />
        <p style={S.ajuda}>
          No Asaas: Menu do perfil → Integrações → Chaves de API → gerar chave. A chave que começa com $aact_hmlg_ é do teste (sandbox) e a $aact_prod_ é a valendo; o ambiente é reconhecido pela própria chave.
        </p>

        <label style={S.label}>Token do aviso automático (webhook)</label>
        <input style={S.input} type="password" autoComplete="new-password" autoCapitalize="none" spellCheck={false} value={asToken} onChange={(e) => setAsToken(e.target.value)} placeholder="Invente uma frase de 32+ letras e números, sem espaços" />
        <p style={S.ajuda}>
          No Asaas, em Integrações → Webhooks, crie um webhook com este endereço, versão da API v3, e cole nele o mesmo token que você digitou acima. Marque os eventos de cobrança (Pagamento confirmado/recebido, estornado, excluído):
        </p>
        <LinhaCopiavel texto={webhookAsaas} onCopiado={(ok) => onFlash(ok ? 'Endereço copiado' : 'Não consegui copiar')} />
        {as && as.configurado && (
          <button style={{ ...S.linkBtn, paddingLeft: 0, color: t.rose }} onClick={() => remover('asaasChave', 'Chave do Asaas removida')}>
            Remover a chave salva
          </button>
        )}
        {as && as.webhookConfigurado && (
          <button style={{ ...S.linkBtn, paddingLeft: 0, color: t.rose }} onClick={() => remover('asaasWebhook', 'Token do aviso removido')}>
            Remover o token do aviso
          </button>
        )}
      </div>

      <div style={S.bloco}>
        <p style={S.blocoTitulo}>Mercado Pago (alternativa)</p>
        {mp && (
          <div style={{ marginBottom: 6 }}>
            <Selo ok={mp.configurado}>{mp.configurado ? `Credencial salva ${mp.final}` : 'Sem credencial'}</Selo>{' '}
            {mp.configurado && <Selo ok={mp.producao}>{mp.producao ? 'produção' : 'teste'}</Selo>}{' '}
            <Selo ok={mp.webhookConfigurado}>{mp.webhookConfigurado ? 'aviso automático ligado' : 'sem aviso automático'}</Selo>
          </div>
        )}
        <label style={{ ...S.label, marginTop: 10 }}>Access Token {mp && mp.configurado ? '(deixe vazio para manter o atual)' : ''}</label>
        <input
          style={S.input}
          type="password"
          autoComplete="new-password"
          autoCapitalize="none"
          spellCheck={false}
          value={mpToken}
          onChange={(e) => setMpToken(e.target.value)}
          placeholder="APP_USR-…"
        />
        <p style={S.ajuda}>Fica em Mercado Pago → Suas integrações → sua aplicação → Credenciais de produção. Sua conta precisa ter uma chave Pix cadastrada.</p>

        <label style={S.label}>Assinatura secreta do aviso (webhook)</label>
        <input style={S.input} type="password" autoComplete="new-password" autoCapitalize="none" spellCheck={false} value={mpSegredo} onChange={(e) => setMpSegredo(e.target.value)} placeholder="Cole aqui a assinatura secreta" />
        <p style={S.ajuda}>
          No Mercado Pago, em Webhooks, coloque este endereço na URL de produção e marque o evento “Pagamentos”. Depois copie a assinatura secreta que ele mostrar:
        </p>
        <LinhaCopiavel texto={webhook} onCopiado={(ok) => onFlash(ok ? 'Endereço copiado' : 'Não consegui copiar')} />
        {!config.siteUrl && <p style={S.ajuda}>Dica: preencha “Endereço do seu site” em Ajustes para este endereço ficar definitivo.</p>}
        {mp && mp.webhookConfigurado && (
          <button style={{ ...S.linkBtn, paddingLeft: 0, color: t.rose }} onClick={() => remover('mercadoPagoWebhook', 'Assinatura removida')}>
            Remover a assinatura salva
          </button>
        )}
      </div>

      <div style={S.bloco}>
        <p style={S.blocoTitulo}>Entrada das clientes com Google</p>
        {gg && <Selo ok={gg.configurado}>{gg.configurado ? `Ligado (segredo ${gg.segredoFinal})` : 'Desligado'}</Selo>}
        <p style={S.ajuda}>
          No Google Cloud Console: APIs e serviços → Credenciais → Criar credenciais → ID do cliente OAuth → Aplicativo da Web. Em “URIs de redirecionamento autorizados”, cole exatamente:
        </p>
        <LinhaCopiavel texto={`${origemDoSite}/api/cliente/google/retorno`} onCopiado={(ok) => onFlash(ok ? 'Endereço copiado' : 'Não consegui copiar')} />
        <p style={S.ajuda}>Na “Tela de permissão OAuth”, deixe o app como Externo e publicado (em produção), só com o escopo de e-mail.</p>
        <label style={S.label}>ID do cliente {gg && gg.configurado ? `(atual: ${gg.clientId.slice(0, 14)}…)` : ''}</label>
        <input style={S.input} autoCapitalize="none" spellCheck={false} value={gId} onChange={(e) => setGId(e.target.value)} placeholder="….apps.googleusercontent.com" />
        <label style={S.label}>Chave secreta do cliente</label>
        <input style={S.input} type="password" autoComplete="new-password" autoCapitalize="none" spellCheck={false} value={gSegredo} onChange={(e) => setGSegredo(e.target.value)} placeholder="GOCSPX-…" />
        {gg && gg.configurado && (
          <button style={{ ...S.linkBtn, paddingLeft: 0, color: t.rose }} onClick={() => remover('google', 'Entrada com Google desligada')}>
            Desligar a entrada com Google
          </button>
        )}
      </div>

      <div style={S.bloco}>
        <p style={S.blocoTitulo}>Código de entrada por e-mail (Resend)</p>
        {rs && (
          <div style={{ marginBottom: 6 }}>
            <Selo ok={rs.configurado}>{rs.configurado ? `Chave salva ${rs.final}` : 'Sem chave'}</Selo>{' '}
            <Selo ok={!!rs.remetente}>{rs.remetente ? `assinado por ${rs.remetente}` : 'falta o remetente (Ajustes)'}</Selo>
          </div>
        )}
        <p style={S.ajuda}>
          Crie a conta em resend.com, adicione e verifique o seu domínio (Domains → Add domain; ele mostra os registros para colar no DNS da Cloudflare) e gere uma chave em API Keys com permissão “Sending access”.
        </p>
        <label style={S.label}>Chave da API do Resend</label>
        <input style={S.input} type="password" autoComplete="new-password" autoCapitalize="none" spellCheck={false} value={resendChave} onChange={(e) => setResendChave(e.target.value)} placeholder="re_…" />
        {rs && rs.configurado && (
          <button style={{ ...S.linkBtn, paddingLeft: 0, color: t.rose }} onClick={() => remover('resendChave', 'Chave do Resend removida')}>
            Remover a chave salva
          </button>
        )}
      </div>

      <div style={S.bloco}>
        <p style={S.blocoTitulo}>Quem envia</p>
        {status && <Selo ok={status.remetenteDocumentoConfigurado}>{status.remetenteDocumentoConfigurado ? 'CPF/CNPJ salvo' : 'Falta o CPF/CNPJ'}</Selo>}
        <label style={{ ...S.label, marginTop: 10 }}>CPF ou CNPJ de quem envia</label>
        <input style={S.input} inputMode="numeric" autoComplete="off" value={documento} onChange={(e) => setDocumento(e.target.value)} placeholder={status && status.remetenteDocumentoConfigurado ? 'Já salvo — digite só para trocar' : 'Somente números'} />
        <p style={S.ajuda}>A etiqueta exige o documento de quem envia. Os demais dados (endereço, telefone) ficam em Ajustes.</p>
      </div>

      {teste && (
        <div style={{ marginTop: 14 }} ref={resultadoRef}>
          {[['Melhor Envio', teste.melhorEnvio], ['Asaas', teste.asaas], ['Mercado Pago', teste.mercadoPago]].filter(([, r]) => r).map(([nome, r]) => (
            <div key={nome} style={r.ok ? S.caixaOk : S.caixaErro}>
              <strong>{r.ok ? '✓' : '✗'} {nome}:</strong> {r.mensagem}
            </div>
          ))}
        </div>
      )}

      {erro && <p style={S.erro} role="alert">{erro}</p>}
      <BotaoAcao estilo={{ ...S.cta, marginTop: 18 }} ocupado={ocupado === 'salvar'} rotulo="Salvar e testar" rotuloOcupado="Salvando e testando…" onClick={salvarETestar} />
      <BotaoAcao estilo={S.ctaGhost} ocupado={ocupado === 'testar'} rotulo="Só testar o que já está salvo" rotuloOcupado="Testando…" onClick={soTestar} />
    </Folha>
  );
}
