/* ─────────────────────────────────────────────────────────────
   Página do frete (a que a cliente abre pelo link).

   Passos: CEP → opções de frete → dados + Pix → acompanhamento (pago, etiqueta, postado, entregue).
   Regras desta página:
   - tudo o que vem do servidor entra na tela como TEXTO (nunca como HTML);
   - nenhum dado pessoal é guardado no navegador;
   - quem decide preço, status e pagamento é sempre o servidor.
   ───────────────────────────────────────────────────────────── */
(function () {
  'use strict';

  var raiz = document.getElementById('raiz');
  var API = '/api'; // a página e a API ficam no mesmo servidor

  /* ----------------------------------------------------------- utilidades */

  function pegarToken() {
    var m = location.pathname.match(/\/f\/([A-Za-z0-9_-]{32})\/?$/);
    if (m) return m[1];
    var q = new URLSearchParams(location.search).get('c');
    return q && /^[A-Za-z0-9_-]{32}$/.test(q) ? q : '';
  }

  /** Cria elemento. filhos: texto, elemento, array ou null. Atributos on* viram eventos. */
  function h(tag, attrs) {
    var el = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        var v = attrs[k];
        if (v === null || v === undefined || v === false) return;
        if (k.slice(0, 2) === 'on' && typeof v === 'function') el.addEventListener(k.slice(2), v);
        else if (k === 'class') el.className = v;
        else if (k === 'value') el.value = v;
        else if (v === true) el.setAttribute(k, '');
        else el.setAttribute(k, String(v));
      });
    }
    for (var i = 2; i < arguments.length; i += 1) juntar(el, arguments[i]);
    return el;
  }
  function juntar(el, f) {
    if (f === null || f === undefined || f === false) return;
    if (Array.isArray(f)) f.forEach(function (x) { juntar(el, x); });
    else if (f.nodeType) el.appendChild(f);
    else el.appendChild(document.createTextNode(String(f)));
  }

  var fmtReais = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
  function brl(centavos) { return fmtReais.format(Number(centavos) / 100); }

  function soDigitos(v) { return String(v || '').replace(/\D/g, ''); }
  function mascaraCep(v) { var d = soDigitos(v).slice(0, 8); return d.length > 5 ? d.slice(0, 5) + '-' + d.slice(5) : d; }
  function mascaraCpf(v) {
    var d = soDigitos(v).slice(0, 11);
    if (d.length > 9) return d.slice(0, 3) + '.' + d.slice(3, 6) + '.' + d.slice(6, 9) + '-' + d.slice(9);
    if (d.length > 6) return d.slice(0, 3) + '.' + d.slice(3, 6) + '.' + d.slice(6);
    if (d.length > 3) return d.slice(0, 3) + '.' + d.slice(3);
    return d;
  }
  function mascaraTel(v) {
    var d = soDigitos(v);
    if (d.length > 11 && d.slice(0, 2) === '55') d = d.slice(2);
    d = d.slice(0, 11);
    if (d.length > 6) return '(' + d.slice(0, 2) + ') ' + d.slice(2, d.length - 4) + '-' + d.slice(d.length - 4);
    if (d.length > 2) return '(' + d.slice(0, 2) + ') ' + d.slice(2);
    return d;
  }
  function cpfOk(v) {
    var c = soDigitos(v);
    if (c.length !== 11 || /^(\d)\1{10}$/.test(c)) return false;
    function calc(base) {
      var soma = 0;
      for (var i = 0; i < base; i += 1) soma += Number(c[i]) * (base + 1 - i);
      var r = (soma * 10) % 11;
      return r === 10 ? 0 : r;
    }
    return calc(9) === Number(c[9]) && calc(10) === Number(c[10]);
  }
  function emailOk(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(v || '').trim()); }

  function pesoTexto(kg) {
    var n = Number(kg);
    if (!isFinite(n) || n <= 0) return '';
    return n < 1 ? Math.round(n * 1000) + ' g' : n.toLocaleString('pt-BR', { maximumFractionDigits: 2 }) + ' kg';
  }
  function numTexto(n) { return Number(n).toLocaleString('pt-BR', { maximumFractionDigits: 1 }); }

  function dataHora(ms) {
    if (!ms) return '';
    try {
      return new Date(ms).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
    } catch (e) { return ''; }
  }

  function linkSeguro(url) {
    try {
      var u = new URL(String(url || ''));
      return u.protocol === 'https:' ? u.href : '';
    } catch (e) { return ''; }
  }

  var toastTimer = null;
  function aviso(texto) {
    var antigo = document.querySelector('.toast');
    if (antigo) antigo.remove();
    var t = h('div', { class: 'toast', role: 'status' }, texto);
    document.body.appendChild(t);
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.remove(); }, 2600);
  }

  function copiar(texto, areaFallback) {
    function plano() {
      try {
        var a = areaFallback || h('textarea', { readonly: true });
        if (!areaFallback) { document.body.appendChild(a); a.value = texto; }
        a.focus();
        a.select();
        a.setSelectionRange(0, texto.length);
        var ok = document.execCommand('copy');
        if (!areaFallback) a.remove();
        return ok;
      } catch (e) { return false; }
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(texto).then(function () { return true; }, function () { return plano(); });
    }
    return Promise.resolve(plano());
  }

  /* ------------------------------------------------------------ servidor */

  var TOKEN = pegarToken();

  // Diferença entre o relógio do servidor e o do aparelho (relógio errado não pode "vencer" um Pix válido).
  var deltaRelogio = 0;
  function agoraServidor() { return Date.now() + deltaRelogio; }

  function chamar(metodo, caminho, corpo) {
    var ctrl = typeof AbortController === 'function' ? new AbortController() : null;
    var limite = setTimeout(function () { if (ctrl) ctrl.abort(); }, 30000);
    var opcoes = {
      method: metodo,
      cache: 'no-store',
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      headers: { Accept: 'application/json' },
    };
    if (ctrl) opcoes.signal = ctrl.signal;
    if (corpo !== undefined) {
      opcoes.headers['Content-Type'] = 'application/json';
      opcoes.body = JSON.stringify(corpo);
    }
    return fetch(API + '/frete/' + TOKEN + caminho, opcoes)
      .then(function (r) {
        var cab = r.headers && r.headers.get && r.headers.get('Date');
        var ms = cab ? Date.parse(cab) : NaN;
        if (isFinite(ms)) deltaRelogio = ms - Date.now();
        return r.text().then(function (txt) {
          var json = null;
          try { json = txt ? JSON.parse(txt) : {}; } catch (e) { json = null; }
          if (!r.ok || !json) {
            var err = new Error((json && json.erro) || 'Não conseguimos falar com a loja agora. Tente de novo em instantes.');
            err.codigo = (json && json.codigo) || 'falha';
            err.http = r.status;
            throw err;
          }
          return json;
        });
      })
      .catch(function (e) {
        if (e && e.codigo) throw e;
        var err = new Error('Sem conexão com a loja. Confira sua internet e tente de novo.');
        err.codigo = 'rede';
        throw err;
      })
      .then(function (v) { clearTimeout(limite); return v; }, function (e) { clearTimeout(limite); throw e; });
  }

  /* -------------------------------------------------------------- estado */

  var estado = {
    view: null,
    etapa: '', // cep | opcoes | dados | pix | acompanha | cancelado | invalido
    cotacao: null, // { cep, endereco, foraDoPadrao, opcoes }
    opcaoId: '',
    campos: { cep: '', nome: '', telefone: '', email: '', cpf: '', numero: '', complemento: '', rua: '', bairro: '', cidade: '', uf: '' },
    avisoInicial: '',
    salvo: null, // dados da cliente logada na Minha central (só quando o frete é dela)
  };
  var relogios = { poll: null, contagem: null };

  function parar() {
    clearTimeout(relogios.poll);
    clearInterval(relogios.contagem);
    relogios.poll = null;
    relogios.contagem = null;
  }

  function assinatura(v) {
    return JSON.stringify([v.status, v.servico, v.pagamento && v.pagamento.status, !!v.pix, !!v.checkout, v.rastreio, v.etiquetaPronta, v.lista && v.lista.liberada, v.despachadoEm]);
  }

  function etapaDaView(v) {
    if (v.status === 'cancelado') return 'cancelado';
    // Lista da semana: antes da divulgação das cotações não há o que escolher nem pagar.
    if (v.lista && !v.lista.liberada && (v.status === 'criado' || (v.status === 'aguardando_pagamento' && !v.pix && !v.checkout))) return 'espera';
    if (v.status === 'criado') return 'cep';
    if (v.status === 'aguardando_pagamento') return v.checkout ? 'checkout' : v.pix ? 'pix' : 'cep';
    return 'acompanha';
  }

  function aplicarView(v, opcoes) {
    var antes = estado.view;
    var assinaturaAntes = antes ? assinatura(antes) : '';
    estado.view = v;
    var nova = etapaDaView(v);
    var forcar = opcoes && opcoes.forcar;
    // Quem está preenchendo o CEP/dados não deve perder o que digitou por causa de uma atualização.
    var digitando = estado.etapa === 'cep' || estado.etapa === 'opcoes' || estado.etapa === 'dados';
    if (digitando && nova === 'cep' && !forcar) return;
    if (!forcar && estado.etapa === nova && assinaturaAntes === assinatura(v)) return;
    estado.etapa = nova;
    if (nova !== 'cep') estado.avisoInicial = '';
    if (nova === 'cep' && !estado.campos.cep && v.cep) estado.campos.cep = mascaraCep(v.cep);
    desenhar();
  }

  /* ------------------------------------------------------------ desenho */

  function cabecalho() {
    return [
      h('h1', { class: 'marca' }, 'Delas para Elas'),
      h('p', { class: 'sub' }, estado.view && estado.view.tipo === 'envio' ? 'Envio das suas peças' : usaCheckout() ? 'Sua compra' : 'Frete da sua compra'),
    ];
  }

  function usaCheckout() { return !!(estado.view && estado.view.forma === 'checkout'); }

  /** Peças que entram no mesmo pagamento (só nomes e valores) e, quando já há frete escolhido, o total. */
  function resumoDoPedido(freteCentavos, rotuloFrete) {
    var v = estado.view;
    var pecas = (v && v.pecas) || [];
    var linhas = pecas.map(function (p) {
      return h('div', { class: 'linha' }, h('span', null, p.nome), h('span', null, brl(p.valorCentavos)));
    });
    // Brinde da loja: desconta do valor das peças (o servidor já tirou do total; aqui só mostra).
    ((v && v.brindes) || []).forEach(function (b) {
      var rotulo = /^brinde\b/i.test(b.nome) ? b.nome : 'Brinde: ' + b.nome;
      linhas.push(h('div', { class: 'linha brinde' }, h('span', null, rotulo), h('span', null, '− ' + brl(b.valorCentavos))));
    });
    if (pecas.length > 1 || (v && v.descontoCentavos)) linhas.push(h('div', { class: 'linha' }, h('span', null, 'Peças'), h('strong', null, brl(v.pecasCentavos))));
    if (freteCentavos !== undefined && freteCentavos !== null) {
      linhas.push(h('div', { class: 'linha' }, h('span', null, rotuloFrete || 'Frete'), h('span', null, brl(freteCentavos))));
      linhas.push(h('div', { class: 'linha total' }, h('span', null, 'Total'), h('strong', null, brl((v.pecasCentavos || 0) + freteCentavos))));
    }
    // Envio de peças já pagas: só a lista do pacote (nada delas é cobrado de novo) e o frete.
    var itens = (v && v.itens) || [];
    if (itens.length) {
      var doPacote = itens.map(function (p) {
        return h('div', { class: 'linha' }, h('span', null, p.nome), h('span', null, 'paga'));
      });
      if (freteCentavos !== undefined && freteCentavos !== null) doPacote.push(h('div', { class: 'linha total' }, h('span', null, rotuloFrete || 'Frete'), h('strong', null, brl(freteCentavos))));
      return h('div', { class: 'cartao pedido' }, h('h2', null, 'Vai no pacote'), doPacote);
    }
    if (!linhas.length) return null;
    return h('div', { class: 'cartao pedido' }, h('h2', null, 'Seu pedido'), linhas);
  }

  function chipPacote() {
    var p = estado.view && estado.view.pacote;
    if (!p) return null;
    var partes = [numTexto(p.comprimento) + ' × ' + numTexto(p.largura) + ' × ' + numTexto(p.altura) + ' cm'];
    var peso = pesoTexto(p.pesoKg);
    if (peso) partes.push(peso);
    return h('span', { class: 'pacote' }, 'Seu pacote: ' + partes.join(' · '));
  }

  function rodape() {
    return h('p', { class: 'rodape' },
      'Delas para Elas · este link é só seu, não compartilhe.',
      estado.salvo ? [h('br'), h('a', { href: '/minha-central' }, 'Voltar para a minha central')] : null);
  }

  /**
   * A cliente está logada na Minha central e o frete é dela? Então os dados de entrega já vêm preenchidos.
   * Pedido separado, com o cookie da central (só ele: o link do frete continua funcionando sem login nenhum).
   */
  function buscarDadosSalvos() {
    if (typeof fetch !== 'function') return Promise.resolve();
    return fetch(API + '/cliente/preencher/' + TOKEN, { credentials: 'same-origin', cache: 'no-store', headers: { Accept: 'application/json' } })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) {
        var d = j && j.dados;
        if (!d) return;
        estado.salvo = d;
        var f = estado.campos;
        if (!f.nome) f.nome = d.nome || '';
        if (!f.telefone) f.telefone = mascaraTel(d.telefone);
        if (!f.email) f.email = d.email || '';
        if (!f.cpf) f.cpf = mascaraCpf(d.cpf);
        if (!f.cep && d.cep) f.cep = mascaraCep(d.cep);
        if (estado.etapa === 'cep') desenhar();
      })
      .catch(function () {});
  }

  function desenhar() {
    parar();
    var v = estado.view;
    var e = estado.etapa;
    raiz.textContent = '';
    if (e === 'invalido') return telaInvalida();
    if (!v) return;
    if (e === 'cancelado') return telaCancelado();
    if (e === 'espera') return telaEspera();
    if (e === 'cep') return telaCep();
    if (e === 'opcoes') return telaOpcoes();
    if (e === 'dados') return telaDados();
    if (e === 'pix') return telaPix();
    if (e === 'checkout') return telaCheckout();
    return telaAcompanha();
  }

  function telaInvalida(msg) {
    raiz.textContent = '';
    raiz.appendChild(h('div', null,
      cabecalho(),
      h('div', { class: 'cartao' },
        h('h2', null, 'Link não encontrado'),
        h('p', { class: 'texto' }, msg || 'Este link não é válido ou foi trocado. Peça um novo para a loja pelo WhatsApp.'),
      ),
      rodape(),
    ));
  }

  function telaCancelado() {
    raiz.appendChild(h('div', null,
      cabecalho(),
      h('div', { class: 'cartao' },
        h('h2', null, 'Link cancelado'),
        h('p', { class: 'texto' }, 'A loja cancelou este link de frete. Se foi engano, é só pedir um novo pelo WhatsApp.'),
      ),
      rodape(),
    ));
  }

  /** "ter 22/12 às 21:00", no horário de Brasília (UTC−3), seja qual for o fuso do celular. */
  function quando(ms) {
    if (!ms) return '';
    var d = new Date(ms - 3 * 3600000);
    var dois = function (n) { return (n < 10 ? '0' : '') + n; };
    return ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'][d.getUTCDay()] + ' ' + dois(d.getUTCDate()) + '/' + dois(d.getUTCMonth() + 1) + ' às ' + dois(d.getUTCHours()) + ':' + dois(d.getUTCMinutes());
  }

  /** Prazo do pagamento da lista da semana (aparece enquanto ela escolhe e paga). */
  function avisoDaLista() {
    var l = estado.view && estado.view.lista;
    if (!l || !l.liberada) return null;
    if (l.atrasada) return h('div', { class: 'aviso', role: 'status' }, 'O prazo desta semana já passou. Ainda dá para pagar, mas o pacote sai na próxima coleta.');
    return h('p', { class: 'pequeno' }, 'Pague o frete até ' + quando(l.pagamento) + ' para ir na coleta de ' + quando(l.coleta) + '.');
  }

  /* ---- antes da divulgação das cotações (lista da semana) */

  function telaEspera() {
    var v = estado.view;
    var l = v.lista;
    raiz.appendChild(h('div', null,
      cabecalho(),
      h('p', { class: 'ola' }, v.nome ? 'Oi, ' + v.nome + '!' : 'Oi!'),
      h('div', { class: 'cartao' },
        h('h2', null, 'Seu pedido está na ' + (l.nome || 'lista da semana')),
        h('p', { class: 'texto' }, 'A cotação do frete sai ' + quando(l.divulgacao) + '. Volte aqui nesse horário para escolher a transportadora e pagar o frete.'),
        h('p', { class: 'texto' }, 'Prazo para pagar: ' + quando(l.pagamento) + '. Coleta: ' + quando(l.coleta) + '.'),
      ),
      resumoDoPedido(),
      rodape(),
    ));
    // Abre sozinha quando a cotação sair (se a página ficar aberta até lá).
    var falta = l.divulgacao - agoraServidor();
    if (falta > 0) relogios.poll = setTimeout(function () { relogios.poll = null; recarregar(true); }, Math.min(falta + 2000, 6 * 3600000));
  }

  /* ---- passo 1: CEP */

  function telaCep() {
    var v = estado.view;
    var erro = h('div', { class: 'erro', role: 'alert', hidden: true });
    var campo = h('input', {
      type: 'text', id: 'cep', class: 'cep', inputmode: 'numeric', autocomplete: 'postal-code', maxlength: '9',
      placeholder: '00000-000', value: estado.campos.cep, 'aria-describedby': 'cep-ajuda',
    });
    var botao = h('button', { class: 'botao', type: 'submit' }, 'Ver opções de frete');

    function mostrar(msg) { erro.textContent = msg; erro.hidden = !msg; }

    campo.addEventListener('input', function () {
      var m = mascaraCep(campo.value);
      if (campo.value !== m) campo.value = m;
      estado.campos.cep = m;
      mostrar('');
    });

    var form = h('form', {
      novalidate: true,
      onsubmit: function (ev) {
        ev.preventDefault();
        var cep = soDigitos(campo.value);
        if (cep.length !== 8) { mostrar('Digite o CEP com 8 números.'); campo.focus(); return; }
        botao.disabled = true;
        botao.textContent = 'Calculando…';
        mostrar('');
        chamar('POST', '/cotar', { cep: cep }).then(function (c) {
          estado.cotacao = c;
          estado.opcaoId = '';
          estado.campos.cep = mascaraCep(c.cep);
          var salvo = estado.salvo;
          // Mesmo CEP do endereço salvo na central: rua, número e complemento dela vêm junto.
          if (salvo && salvo.cep === c.cep) {
            estado.campos.rua = salvo.rua || (c.endereco && c.endereco.rua) || '';
            estado.campos.bairro = salvo.bairro || (c.endereco && c.endereco.bairro) || '';
            estado.campos.cidade = (c.endereco && c.endereco.cidade) || salvo.cidade || '';
            estado.campos.uf = (c.endereco && c.endereco.uf) || salvo.uf || '';
            if (!estado.campos.numero) estado.campos.numero = salvo.numero || '';
            if (!estado.campos.complemento) estado.campos.complemento = salvo.complemento || '';
          } else if (c.endereco) {
            estado.campos.rua = c.endereco.rua || '';
            estado.campos.bairro = c.endereco.bairro || '';
            estado.campos.cidade = c.endereco.cidade || '';
            estado.campos.uf = c.endereco.uf || '';
          } else {
            estado.campos.rua = estado.campos.bairro = estado.campos.cidade = estado.campos.uf = '';
          }
          estado.etapa = 'opcoes';
          desenhar();
        }).catch(function (err) {
          botao.disabled = false;
          botao.textContent = 'Ver opções de frete';
          if (err.codigo === 'encerrado' || err.codigo === 'link_invalido') { recarregar(true); return; }
          mostrar(err.message);
        });
      },
    },
      h('label', { for: 'cep' }, 'Para qual CEP vamos enviar?'),
      campo,
      h('p', { class: 'pequeno', id: 'cep-ajuda' }, 'Usamos o CEP só para calcular o frete e o prazo.'),
      erro,
      botao,
    );

    var avisoTopo = estado.avisoInicial ? h('div', { class: 'aviso', role: 'status' }, estado.avisoInicial) : null;
    estado.avisoInicial = '';

    raiz.appendChild(h('div', null,
      cabecalho(),
      h('p', { class: 'ola' }, v.nome ? 'Oi, ' + v.nome + '!' : 'Oi!'),
      h('p', { class: 'texto' }, usaCheckout()
        ? 'Sua compra já está separada. Falta escolher o envio e pagar — Pix, cartão de crédito ou débito. Leva um minutinho.'
        : 'Sua compra já está separada. Falta escolher o envio e pagar o frete — leva um minutinho.'),
      resumoDoPedido(),
      chipPacote(),
      avisoTopo,
      avisoDaLista(),
      h('div', { class: 'cartao' }, form),
      rodape(),
    ));
  }

  /* ---- passo 2: opções do Melhor Envio */

  function prazoTexto(dias) {
    var n = Number(dias);
    if (!isFinite(n) || n <= 0) return '';
    return n === 1 ? 'Chega em até 1 dia útil' : 'Chega em até ' + n + ' dias úteis';
  }

  function telaOpcoes() {
    var c = estado.cotacao;
    var erro = h('div', { class: 'erro', role: 'alert', hidden: true });
    var continuar = h('button', { class: 'botao', type: 'button', disabled: !estado.opcaoId }, 'Continuar');
    var botoes = [];

    function marcar(id) {
      estado.opcaoId = id;
      botoes.forEach(function (b) { b.el.setAttribute('aria-pressed', b.id === id ? 'true' : 'false'); });
      continuar.disabled = false;
      erro.hidden = true;
    }

    var lista = h('div', { class: 'opcoes', role: 'group', 'aria-label': 'Opções de frete' });
    c.opcoes.forEach(function (o) {
      var el = h('button', {
        type: 'button', class: 'opcao', 'aria-pressed': estado.opcaoId === o.id ? 'true' : 'false',
        onclick: function () { marcar(o.id); },
      },
        h('span', null,
          h('div', { class: 'nome' }, o.empresa + ' ' + o.nome),
          h('div', { class: 'prazo' }, prazoTexto(o.prazoDias)),
        ),
        h('span', { class: 'preco' }, brl(o.precoCentavos)),
      );
      botoes.push({ id: o.id, el: el });
      lista.appendChild(el);
    });

    continuar.addEventListener('click', function () {
      if (!estado.opcaoId) { erro.textContent = 'Escolha uma das opções.'; erro.hidden = false; return; }
      estado.etapa = 'dados';
      desenhar();
    });

    var local = c.endereco && c.endereco.cidade ? c.endereco.cidade + ' / ' + c.endereco.uf + ' · CEP ' + mascaraCep(c.cep) : 'CEP ' + mascaraCep(c.cep);

    raiz.appendChild(h('div', null,
      cabecalho(),
      h('div', { class: 'cartao' },
        h('h2', null, 'Escolha o envio'),
        h('p', { class: 'texto' }, 'Entrega em ' + local + '.'),
        c.foraDoPadrao ? h('div', { class: 'aviso' }, 'Correios e Jadlog não atendem este CEP. Estas são as opções disponíveis.') : null,
        lista,
        erro,
        continuar,
        h('button', {
          class: 'botao claro', type: 'button',
          onclick: function () { estado.etapa = 'cep'; desenhar(); },
        }, 'Trocar CEP'),
      ),
      h('p', { class: 'pequeno' }, usaCheckout()
        ? 'Na próxima etapa você paga ' + ((estado.view.pecas || []).length ? 'as peças e o frete juntos' : 'o frete') + ', com Pix, cartão de crédito ou débito.'
        : 'O valor do frete é pago por Pix, logo em seguida. As peças você já pagou.'),
      rodape(),
    ));
  }

  /* ---- passo 3: dados da cliente e Pix */

  function telaDados() {
    var c = estado.cotacao;
    var opcao = c.opcoes.filter(function (o) { return o.id === estado.opcaoId; })[0];
    if (!opcao) { estado.etapa = 'opcoes'; return desenhar(); }
    var f = estado.campos;
    var erro = h('div', { class: 'erro', role: 'alert', hidden: true });
    var totalCentavos = (estado.view.pecasCentavos || 0) + opcao.precoCentavos;
    var rotuloBotao = usaCheckout() ? 'Ir para o pagamento · ' + brl(totalCentavos) : 'Gerar Pix de ' + brl(opcao.precoCentavos);
    var botao = h('button', { class: 'botao', type: 'submit' }, rotuloBotao);
    function mostrar(msg) { erro.textContent = msg; erro.hidden = !msg; }

    function entrada(id, rotulo, extras, mascara) {
      var el = h('input', Object.assign({ type: 'text', id: id, value: f[id] || '', maxlength: '120' }, extras));
      el.addEventListener('input', function () {
        if (mascara) {
          var m = mascara(el.value);
          if (el.value !== m) el.value = m;
        }
        f[id] = el.value;
        mostrar('');
      });
      return { rotulo: h('label', { for: id }, rotulo), el: el };
    }

    var nome = entrada('nome', 'Nome completo', { autocomplete: 'name', autocapitalize: 'words' });
    var tel = entrada('telefone', 'WhatsApp com DDD', { type: 'tel', inputmode: 'tel', autocomplete: 'tel-national', placeholder: '(47) 99999-9999', maxlength: '16' }, mascaraTel);
    var email = entrada('email', usaCheckout() ? 'E-mail (para o recibo do pagamento)' : 'E-mail (o Pix exige)', { type: 'email', inputmode: 'email', autocomplete: 'email', autocapitalize: 'none' });
    var cpf = entrada('cpf', usaCheckout() ? 'CPF (para a etiqueta do envio)' : 'CPF (do Pix)', { inputmode: 'numeric', autocomplete: 'off', placeholder: '000.000.000-00', maxlength: '14' }, mascaraCpf);
    var numero = entrada('numero', 'Número', { autocomplete: 'off', maxlength: '20' });
    var compl = entrada('complemento', 'Complemento (opcional)', { autocomplete: 'address-line2', maxlength: '60' });

    // Endereço: o que o CEP trouxe aparece pronto; só pedimos o que faltou.
    var end = c.endereco || {};
    var pedirRua = !end.rua;
    var pedirBairro = !end.bairro;
    var pedirCidade = !end.cidade || !end.uf;
    var rua = pedirRua ? entrada('rua', 'Rua / avenida', { autocomplete: 'address-line1' }) : null;
    var bairro = pedirBairro ? entrada('bairro', 'Bairro', { autocomplete: 'address-level3' }) : null;
    var cidade = pedirCidade ? entrada('cidade', 'Cidade', { autocomplete: 'address-level2' }) : null;
    var uf = pedirCidade ? entrada('uf', 'UF', { autocomplete: 'address-level1', maxlength: '2', autocapitalize: 'characters' }, function (s) { return s.replace(/[^A-Za-z]/g, '').toUpperCase().slice(0, 2); }) : null;

    var resumoEndereco = (!pedirRua || !pedirBairro || !pedirCidade)
      ? h('p', { class: 'texto' }, [end.rua, end.bairro, end.cidade ? end.cidade + ' / ' + end.uf : ''].filter(Boolean).join(' · ') + ' · CEP ' + mascaraCep(c.cep))
      : null;

    function verificar() {
      if (f.nome.trim().split(/\s+/).filter(Boolean).length < 2) { nome.el.focus(); return 'Digite seu nome completo (nome e sobrenome).'; }
      var t = soDigitos(f.telefone);
      if (t.length >= 12 && t.slice(0, 2) === '55') t = t.slice(2);
      if (t.length !== 10 && t.length !== 11) { tel.el.focus(); return 'Digite seu WhatsApp com DDD. Exemplo: (47) 99999-9999.'; }
      if (!emailOk(f.email)) { email.el.focus(); return 'Digite um e-mail válido.'; }
      if (!cpfOk(f.cpf)) { cpf.el.focus(); return 'CPF inválido. Confira os números.'; }
      if (!String(f.numero).trim()) { numero.el.focus(); return 'Falta o número da casa (ou digite S/N).'; }
      if (pedirRua && !String(f.rua).trim()) { rua.el.focus(); return 'Falta o nome da rua.'; }
      if (pedirBairro && !String(f.bairro).trim()) { bairro.el.focus(); return 'Falta o bairro.'; }
      if (pedirCidade && (!String(f.cidade).trim() || String(f.uf).length !== 2)) { (cidade || uf).el.focus(); return 'Falta a cidade e o estado (UF).'; }
      return '';
    }

    var form = h('form', {
      novalidate: true,
      onsubmit: function (ev) {
        ev.preventDefault();
        var problema = verificar();
        if (problema) return mostrar(problema);
        botao.disabled = true;
        botao.textContent = usaCheckout() ? 'Abrindo o pagamento…' : 'Gerando o Pix…';
        mostrar('');
        chamar('POST', '/pagar', {
          opcaoId: opcao.id,
          nome: f.nome.trim(),
          telefone: soDigitos(f.telefone),
          email: f.email.trim(),
          cpf: soDigitos(f.cpf),
          numero: String(f.numero).trim(),
          complemento: String(f.complemento || '').trim(),
          rua: String(f.rua || '').trim(),
          bairro: String(f.bairro || '').trim(),
          cidade: String(f.cidade || '').trim(),
          uf: String(f.uf || '').trim(),
        }).then(function (v) {
          aplicarView(v, { forcar: true });
        }).catch(function (err) {
          botao.disabled = false;
          botao.textContent = rotuloBotao;
          if (err.codigo === 'cotacao_vencida' || err.codigo === 'sem_cotacao') {
            estado.avisoInicial = err.message;
            estado.etapa = 'cep';
            return desenhar();
          }
          if (err.codigo === 'encerrado' || err.codigo === 'link_invalido') return recarregar(true);
          mostrar(err.message);
        });
      },
    },
      nome.rotulo, nome.el,
      tel.rotulo, tel.el,
      email.rotulo, email.el,
      cpf.rotulo, cpf.el,
      h('p', { class: 'pequeno' }, usaCheckout()
        ? (estado.view && estado.view.provedor === 'asaas'
          ? 'O CPF vai na etiqueta do envio e no cadastro do pagamento no Asaas. Os dados do cartão você digita na página segura do Asaas — esta loja não vê nem guarda.'
          : 'O CPF é usado só na etiqueta do envio. Os dados do cartão você digita na página segura do Mercado Pago — esta loja não vê nem guarda.')
        : 'O CPF é exigido pelo Pix e usado só neste pagamento e na etiqueta do envio.'),
      resumoEndereco,
      rua ? [rua.rotulo, rua.el] : null,
      bairro ? [bairro.rotulo, bairro.el] : null,
      cidade ? h('div', { class: 'dupla' }, h('div', null, cidade.rotulo, cidade.el), h('div', { class: 'estreito' }, uf.rotulo, uf.el)) : null,
      h('div', { class: 'dupla' },
        h('div', { class: 'estreito' }, numero.rotulo, numero.el),
        h('div', null, compl.rotulo, compl.el),
      ),
      erro,
      botao,
    );

    raiz.appendChild(h('div', null,
      cabecalho(),
      h('div', { class: 'cartao' },
        h('h2', null, 'Seus dados'),
        h('div', { class: 'resumo' },
          h('span', null, opcao.empresa + ' ' + opcao.nome),
          h('strong', null, brl(opcao.precoCentavos)),
        ),
        usaCheckout() && estado.view.pecasCentavos ? h('div', { class: 'resumo' }, h('span', null, 'Peças + frete'), h('strong', null, brl(totalCentavos))) : null,
        h('button', { class: 'link', type: 'button', onclick: function () { estado.etapa = 'opcoes'; desenhar(); } }, 'Trocar a opção de frete'),
      ),
      h('div', { class: 'cartao' }, form),
      rodape(),
    ));
  }

  /* ---- passo 4 (checkout): pagar na página do Mercado Pago */

  var NOME_DO_PROVEDOR = { asaas: 'Asaas', mercadopago: 'Mercado Pago' };

  function enderecoDoPagamento(url, provedor) {
    var seguro = linkSeguro(url);
    try {
      if (provedor === 'asaas') {
        var u = new URL(seguro);
        return seguro && u.protocol === 'https:' && !u.port && !u.username && !u.password && /^(www\.|sandbox\.)?asaas\.com$/.test(u.hostname) ? seguro : '';
      }
      return seguro && /(^|\.)mercadopago\.(com|com\.br|com\.ar|com\.mx|com\.co|com\.pe|com\.uy|com\.ve|cl)$/.test(new URL(seguro).hostname) ? seguro : '';
    } catch (e) { return ''; }
  }

  function telaCheckout() {
    var v = estado.view;
    var c = v.checkout;
    var destino = enderecoDoPagamento(c.url, c.provedor);
    var nomeProv = NOME_DO_PROVEDOR[c.provedor] || 'Mercado Pago';
    var servico = v.servico ? v.servico.empresa + ' ' + v.servico.nome : 'Frete';
    var parcelas = c.parcelasMax > 1 && c.provedor !== 'asaas'
      ? 'Cartão de crédito à vista ou em até ' + c.parcelasMax + 'x (confira na página os juros, se houver)'
      : c.provedor === 'asaas' ? 'Cartão de crédito (confira na página as parcelas disponíveis)' : 'Cartão de crédito à vista';
    var vence = h('p', { class: 'pequeno' }, '');
    function atualizarContagem() {
      var resta = c.expiraEm - agoraServidor();
      vence.textContent = resta > 0 ? 'Este pagamento fica disponível por ' + tempoRestante(resta) + '.' : 'Confirmando o pagamento…';
      if (resta <= 0) conferir(5000);
    }
    raiz.appendChild(h('div', null,
      cabecalho(),
      resumoDoPedido(v.servico ? v.servico.precoCentavos : 0, servico),
      h('div', { class: 'cartao pix' },
        h('h2', null, 'Escolha como pagar'),
        h('div', { class: 'valor' }, brl(c.valorCentavos)),
        h('ul', { class: 'formas' },
          h('li', null, 'Pix — aprovação na hora'),
          h('li', null, parcelas),
          h('li', null, 'Cartão de débito'),
        ),
        destino
          ? h('a', { class: 'botao', href: destino, rel: 'noopener' }, 'Pagar ' + brl(c.valorCentavos))
          : h('p', { class: 'erro', role: 'alert' }, 'Não foi possível abrir o pagamento. Peça um novo link para a loja.'),
        h('p', { class: 'pequeno' }, 'Você será levada para a página segura do ' + nomeProv + '. Depois do pagamento, volte para este link: ele mostra o andamento do seu pedido.'),
        vence,
      ),
      h('div', { class: 'aviso', role: 'status' }, 'Assim que o pagamento for aprovado, esta página muda sozinha. Pode deixar aberta.'),
      h('button', { class: 'link', type: 'button', onclick: function () { estado.etapa = 'cep'; desenhar(); } }, 'Trocar o CEP ou a opção de frete'),
      rodape(),
    ));
    atualizarContagem();
    relogios.contagem = setInterval(atualizarContagem, 1000);
    agendarConferencia(5000);
  }

  /* ---- passo 4: Pix */

  function tempoRestante(ms) {
    var s = Math.max(0, Math.floor(ms / 1000));
    var m = Math.floor(s / 60);
    var seg = s % 60;
    if (m >= 120) return Math.floor(m / 60) + ' h';
    return m + ':' + (seg < 10 ? '0' : '') + seg;
  }

  function telaPix() {
    var v = estado.view;
    var pix = v.pix;
    var mimeOk = pix.mime === 'image/png' || pix.mime === 'image/jpeg';
    var base64Ok = typeof pix.qrImagem === 'string' && /^[A-Za-z0-9+/=]+$/.test(pix.qrImagem);
    var imagem = mimeOk && base64Ok ? h('img', { src: 'data:' + pix.mime + ';base64,' + pix.qrImagem, alt: 'QR Code do Pix', width: '220', height: '220' }) : null;
    var codigo = h('textarea', { class: 'codigo', readonly: true, 'aria-label': 'Código Pix copia e cola', onfocus: function (ev) { ev.target.select(); } });
    codigo.value = pix.copiaECola;
    var vence = h('p', { class: 'pequeno' }, '');
    var botaoCopiar = h('button', {
      class: 'botao', type: 'button',
      onclick: function () {
        copiar(pix.copiaECola, codigo).then(function (ok) { aviso(ok ? 'Código Pix copiado!' : 'Toque no código e copie manualmente.'); });
      },
    }, 'Copiar código Pix');

    var confirmandoDesde = 0;
    function atualizarContagem() {
      var resta = pix.expiraEm - agoraServidor();
      if (resta > 0) {
        confirmandoDesde = 0;
        vence.textContent = 'Este Pix vale por ' + tempoRestante(resta) + '. Depois você gera outro.';
        return;
      }
      // Venceu: pergunta ao servidor (a cliente pode ter pago no último minuto) antes de pedir tudo de novo.
      vence.textContent = 'Confirmando o pagamento…';
      if (confirmandoDesde && Date.now() - confirmandoDesde < 30000) return;
      confirmandoDesde = Date.now();
      chamar('GET', '/status').then(function (nv) {
        if (nv.pix && nv.pix.expiraEm > agoraServidor()) { estado.view = nv; return; }
        if (nv.pix) return; // o servidor ainda considera este Pix ativo: mantém a tela, sem repetir a pergunta
        if (!estado.campos.cep && nv.cep) estado.campos.cep = mascaraCep(nv.cep);
        if (nv.status === 'aguardando_pagamento') estado.avisoInicial = 'O Pix venceu sem pagamento. Confirme o CEP para gerar um novo.';
        aplicarView(nv, { forcar: true });
      }).catch(function () { /* tenta de novo na próxima volta */ });
    }

    var servico = v.servico ? v.servico.empresa + ' ' + v.servico.nome : 'Frete';
    raiz.appendChild(h('div', null,
      cabecalho(),
      h('div', { class: 'cartao pix' },
        h('h2', null, 'Pague o frete com Pix'),
        h('p', { class: 'texto' }, servico),
        h('div', { class: 'valor' }, brl(pix.valorCentavos)),
        imagem,
        h('p', { class: 'pequeno' }, imagem ? 'Abra o app do seu banco e leia o QR Code, ou use o código abaixo.' : 'Abra o app do seu banco, escolha Pix copia e cola e cole o código abaixo.'),
        codigo,
        botaoCopiar,
        vence,
      ),
      h('div', { class: 'aviso', role: 'status' }, 'Assim que o pagamento cair, esta página muda sozinha. Pode deixar aberta.'),
      rodape(),
    ));

    atualizarContagem();
    relogios.contagem = setInterval(atualizarContagem, 1000);
    agendarConferencia(5000);
  }

  /* ---- passo 5: acompanhamento */

  function telaAcompanha() {
    var v = estado.view;
    var s = v.status;
    // O Melhor Envio só avisa a postagem e a entrega: depois de postado, "Em trânsito" fica como passo atual.
    var ordem = { pago: 1, etiqueta: 1, postado: 3, entregue: 6 };
    var despachado = s === 'etiqueta' && v.despachadoEm > 0;
    var nivel = ordem[s] || 1;
    var r = v.rastreio;

    var servico = v.servico ? v.servico.empresa + ' ' + v.servico.nome : '';
    var passos = [
      { t: usaCheckout() ? 'Pagamento confirmado' : 'Frete pago', d: v.pagamento && v.pagamento.valorCentavos ? brl(v.pagamento.valorCentavos) + (v.pagamento.pagoEm ? ' · ' + dataHora(v.pagamento.pagoEm) : '') : '' },
      { t: 'Preparando pacote', d: despachado ? 'Despachado ' + dataHora(v.despachadoEm) + ' · aguardando o bip da transportadora' : (nivel >= 2 ? 'Pacote pronto' + (servico ? ' · ' + servico : '') : 'A loja está separando e embalando') },
      { t: 'Postado', d: r && r.postadoEm ? dataHora(r.postadoEm) : (nivel >= 3 ? 'A transportadora já está com o seu pacote' : 'Aparece quando a transportadora registrar o pacote') },
      { t: 'Em trânsito', d: nivel === 3 ? 'Os detalhes do caminho aparecem no rastreio da transportadora' : '' },
      { t: 'Saiu para entrega', d: '' },
      { t: 'Entregue', d: r && r.entregueEm ? dataHora(r.entregueEm) : (v.servico && v.servico.prazoDias && nivel < 6 ? prazoTexto(v.servico.prazoDias) + ', contando da postagem' : '') },
    ];

    var lista = h('ul', { class: 'passos' }, passos.map(function (p, i) {
      var n = i + 1;
      var classe = n <= nivel ? 'feito' : (n === nivel + 1 ? 'agora' : '');
      return h('li', { class: classe },
        h('span', { class: 'bola', 'aria-hidden': 'true' }, classe === 'feito' ? '✓' : ''),
        h('span', null, p.t, p.d ? h('small', null, p.d) : null),
      );
    }));

    var titulo = { pago: usaCheckout() ? 'Pagamento confirmado, obrigada!' : 'Frete pago, obrigada!', etiqueta: despachado ? 'Seu pacote foi despachado' : 'Preparando o seu pacote', postado: 'Seu pedido está a caminho', entregue: 'Pedido entregue!' }[s] || 'Pagamento confirmado, obrigada!';
    var frase = {
      pago: 'Recebemos o seu pagamento. A loja vai preparar o seu pedido e postar. O código de rastreio aparece aqui, nesta mesma página.',
      etiqueta: despachado ? 'Entregamos o pacote à transportadora. O status muda para Postado assim que ela registrar o pacote (o bip).' : 'A loja está preparando o seu pacote. Quando a transportadora registrar o pacote, o status muda para Postado.',
      postado: 'A transportadora já está com o seu pacote. Acompanhe pelo código abaixo.',
      entregue: 'Que bom que chegou! Obrigada por comprar na Delas pra Elas.',
    }[s] || '';

    var blocoRastreio = null;
    if (r && r.codigo) {
      var urlRast = linkSeguro(r.url);
      var botaoCodigo = h('button', {
        type: 'button',
        onclick: function () { copiar(r.codigo).then(function (ok) { aviso(ok ? 'Código copiado!' : 'Não consegui copiar.'); }); },
      }, 'Copiar');
      blocoRastreio = h('div', { class: 'cartao' },
        h('h2', null, 'Código de rastreio'),
        h('div', { class: 'rastreio' }, h('code', null, r.codigo), botaoCodigo),
        urlRast ? h('a', { class: 'botao', href: urlRast, target: '_blank', rel: 'noopener noreferrer' }, 'Acompanhar a entrega') : null,
        nivel < 3 ? h('p', { class: 'pequeno' }, 'O código já existe, mas só mostra movimento depois que o pacote for postado.') : null,
      );
    }

    raiz.appendChild(h('div', null,
      cabecalho(),
      h('div', { class: 'ok', role: 'status' }, titulo),
      h('p', { class: 'texto' }, frase),
      h('div', { class: 'cartao' }, h('h2', null, 'Andamento'), lista),
      blocoRastreio,
      rodape(),
    ));

    if (s !== 'entregue') agendarConferencia(s === 'pago' ? 15000 : 60000);
  }

  /* --------------------------------------------------------- atualização */

  function agendarConferencia(ms) {
    clearTimeout(relogios.poll);
    relogios.poll = setTimeout(function () { relogios.poll = null; conferir(ms); }, ms);
  }

  function conferir(ms) {
    clearTimeout(relogios.poll);
    relogios.poll = null;
    if (document.hidden) { agendarConferencia(ms); return; }
    chamar('GET', '/status').then(function (v) {
      var etapaAntes = estado.etapa;
      aplicarView(v, {});
      // aplicarView redesenha (e reagenda) quando algo mudou; se nada mudou, só reagenda.
      if (estado.etapa === etapaAntes && !relogios.poll) agendarConferencia(ms);
    }).catch(function (err) {
      if (err.codigo === 'link_invalido') return mostrarInvalido(err.message);
      agendarConferencia(Math.min(ms * 2, 120000));
    });
  }

  function mostrarInvalido(msg) {
    parar();
    estado.view = null;
    estado.etapa = 'invalido';
    telaInvalida(msg);
  }

  function recarregar(forcar) {
    return chamar('GET', '').then(function (v) { aplicarView(v, { forcar: !!forcar }); }).catch(function (err) {
      if (err.codigo === 'link_invalido') return mostrarInvalido(err.message);
      raiz.textContent = '';
      raiz.appendChild(h('div', null, cabecalho(),
        h('div', { class: 'cartao' },
          h('h2', null, 'Não deu para abrir'),
          h('p', { class: 'texto' }, err.message),
          h('button', { class: 'botao', type: 'button', onclick: function () { recarregar(true); } }, 'Tentar de novo'),
        ), rodape()));
    });
  }

  document.addEventListener('visibilitychange', function () {
    if (!document.hidden && estado.view && (estado.etapa === 'pix' || estado.etapa === 'checkout' || estado.etapa === 'acompanha')) conferir(estado.etapa === 'acompanha' ? 15000 : 5000);
  });

  /* --------------------------------------------------------------- início */

  if (!TOKEN) {
    mostrarInvalido('Falta o código no endereço. Abra o link completo que a loja enviou pelo WhatsApp.');
  } else {
    recarregar(true).then(buscarDadosSalvos);
  }
})();
