/**
 * Delas pra Elas — site-paginas.js
 * Parte do site, guardada como texto: as páginas e o estilo do site (também central.html e central.css), e o
 * código da página que a cliente abre para escolher o frete (frete.html e frete.js) — arquivos /index.html,
 * /estilo.css, /404.html, /fretes.html, /frete.html, /frete.css, /frete.js, /central.html, /central.css.
 *
 * Arquivo gerado por "npm run colar" (o texto de verdade fica nas pastas src/, app/ e site/ do projeto).
 * Cole o arquivo INTEIRO, num arquivo com o nome site-paginas.js no editor do Cloudflare. Não precisa mudar nada nele.
 *
 * O texto de cada página fica entre crases. As barras invertidas que aparecem antes de crases e de ${ são só o jeito
 * de escrever esse texto aqui dentro: o Worker entrega a página sem elas, igual ao arquivo da pasta site/.
 * "etag" é o código de verificação da página inteira (/api/saude confere se o texto colado bate com ele).
 */
export default {
  "/index.html": {
    tipo: "text/html; charset=utf-8",
    etag: "e0a83534e428e5e2",
    corpo: `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
<meta name="theme-color" content="#FBF8F1" />
<meta name="mobile-web-app-capable" content="yes" />
<meta name="apple-mobile-web-app-capable" content="yes" />
<meta name="apple-mobile-web-app-status-bar-style" content="default" />
<meta name="apple-mobile-web-app-title" content="Delas pra Elas" />
<meta name="robots" content="noindex, nofollow" />
<title>Delas pra Elas</title>
<link rel="stylesheet" href="/estilo.css" />
</head>
<body>
<div id="app"><p class="abrindo">Abrindo…</p></div>
<noscript><p class="abrindo">Para usar o app, ative o JavaScript do navegador.</p></noscript>
<script src="/biblioteca.js"></script>
<script src="/app.js"></script>
</body>
</html>
`,
  },
  "/estilo.css": {
    tipo: "text/css; charset=utf-8",
    etag: "96ee93807a970cf2",
    corpo: `/* Regras básicas das telas do app e da tela de Fretes (as cores e o resto do visual ficam dentro das próprias telas). */
html, body { margin: 0; padding: 0; background: #FBF8F1; font-variant-numeric: lining-nums; }
#app { min-height: 100vh; }
* { box-sizing: border-box; -webkit-tap-highlight-color: transparent; }
button { cursor: pointer; font-family: inherit; }
input, textarea, select { font-family: inherit; }
button, input, textarea, select { font-variant-numeric: lining-nums; }
button:focus-visible, input:focus-visible, textarea:focus-visible, select:focus-visible, a:focus-visible { outline: 2px solid #946A24; outline-offset: 2px; }
@media (prefers-reduced-motion: reduce) { * { transition: none !important; animation: none !important; } }

/* "Abrindo…" enquanto o JavaScript carrega */
.abrindo { margin: 0; padding: 40px 24px; text-align: center; color: #7B6448; font: 15px/1.6 -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }

/* página "não encontrada" */
.erro-pagina { min-height: 100vh; display: flex; align-items: center; justify-content: center; color: #452E10; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }
.erro-pagina main { max-width: 360px; padding: 24px; text-align: center; }
.erro-pagina h1 { font-family: Georgia, serif; font-weight: 400; font-size: 24px; margin: 0 0 8px; }
.erro-pagina p { color: #7B6448; line-height: 1.5; margin: 0; }

/* ── painel da loja: menu à esquerda no computador (app da live + Fretes) ───────────────────────────── */
.painel-lateral { display: none; }
.painel-flor path { fill: none; stroke: #BF8635; stroke-width: 4; }
.painel-flor .miolo { fill: #FFFEFB; stroke: #BF8635; stroke-width: 4; }
.painel-flor .centro { fill: #BF8635; }
.painel-icone { width: 20px; height: 20px; flex: 0 0 20px; fill: none; stroke: currentColor; stroke-width: 1.6; stroke-linecap: round; stroke-linejoin: round; }

@media (min-width: 960px) {
  .painel-lateral {
    display: flex; flex-direction: column; position: fixed; inset: 0 auto 0 0; width: 264px; z-index: 30; overflow-y: auto;
    background: #FFFEFB; border-right: 1px solid #E9DFCC; padding: 22px 14px 18px;
    font-family: "DM Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; color: #452E10;
  }
  .painel-conteudo { padding-left: 264px; }
  .painel-marca { display: flex; align-items: center; gap: 12px; padding: 4px 10px 22px; text-decoration: none; color: #452E10; }
  .painel-marca span { font-family: "Cormorant Garamond", Garamond, Georgia, serif; font-weight: 600; font-size: 15px; letter-spacing: .16em; text-transform: uppercase; line-height: 1.25; }
  .painel-marca small { display: block; font-family: "DM Sans", sans-serif; font-weight: 400; font-size: 12px; letter-spacing: 0; text-transform: none; color: #7B6448; }
  .painel-grupo { margin-bottom: 10px; }
  .painel-grupo-nome { margin: 0 10px 6px; font-size: 12.5px; color: #A8977F; }
  .painel-item {
    display: flex; align-items: center; gap: 12px; width: 100%; padding: 8px 12px; margin: 1px 0; border-radius: 12px; border: 0; background: none;
    color: #5E4A33; font-size: 15px; text-decoration: none; text-align: left; cursor: pointer;
  }
  .painel-item:hover { background: #F5EAD5; color: #452E10; }
  .painel-item[aria-current=page] { background: #452E10; color: #FFFEFB; font-weight: 500; }
  .painel-item[aria-current=page] .painel-icone { stroke: #E2BE84; }
  .painel-aviso { margin-left: auto; min-width: 22px; height: 22px; border-radius: 11px; padding: 0 7px; background: #F5EAD5; color: #7A561A; font-size: 12px; font-weight: 600; display: grid; place-items: center; }
  .painel-item[aria-current=page] .painel-aviso { background: #BF8635; color: #FFFEFB; }
  .painel-central { color: #946A24; margin-top: 4px; }
  .painel-quem { margin-top: auto; border-top: 1px solid #E9DFCC; padding-top: 14px; }
  .painel-quem p { margin: 0 12px 8px; font-size: 13px; line-height: 1.35; }
  .painel-quem p span { display: block; color: #7B6448; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

  /* as telas, que nasceram para o celular, ganham espaço; o cabeçalho com abas dá lugar ao menu */
  .so-celular { display: none !important; }
  .painel-pagina { max-width: 820px !important; padding-top: 34px; }
  .painel-doca { left: calc(50% + 132px) !important; max-width: 820px !important; }
  .painel-fundo-folha { align-items: center !important; padding-left: 264px; }
  .painel-folha { max-width: 600px !important; border-radius: 18px !important; max-height: 86vh !important; box-shadow: 0 30px 60px -30px rgba(69, 46, 16, .5); }
  .so-computador { display: block !important; }
}
.so-computador { display: none; }
`,
  },
  "/404.html": {
    tipo: "text/html; charset=utf-8",
    etag: "e73934308651548c",
    corpo: `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<meta name="robots" content="noindex" />
<title>Página não encontrada</title>
<link rel="stylesheet" href="/estilo.css" />
</head>
<body class="erro-pagina">
<main>
  <h1>Página não encontrada</h1>
  <p>Confira o endereço. Se era o link de um frete, peça um novo para a loja.</p>
</main>
</body>
</html>
`,
  },
  "/fretes.html": {
    tipo: "text/html; charset=utf-8",
    etag: "a552396353d1d18c",
    corpo: `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
<meta name="theme-color" content="#FBF8F1" />
<meta name="mobile-web-app-capable" content="yes" />
<meta name="apple-mobile-web-app-capable" content="yes" />
<meta name="apple-mobile-web-app-status-bar-style" content="default" />
<meta name="apple-mobile-web-app-title" content="Fretes" />
<meta name="robots" content="noindex, nofollow" />
<title>Fretes · Delas pra Elas</title>
<link rel="stylesheet" href="/estilo.css" />
</head>
<body>
<div id="app"><p class="abrindo">Abrindo…</p></div>
<noscript><p class="abrindo">Para usar a tela de Fretes, ative o JavaScript do navegador.</p></noscript>
<script src="/biblioteca.js"></script>
<script src="/fretes.js"></script>
</body>
</html>
`,
  },
  "/frete.html": {
    tipo: "text/html; charset=utf-8",
    etag: "06cd1883143107e4",
    corpo: `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
<meta name="theme-color" content="#FBF8F1" />
<meta name="robots" content="noindex, nofollow" />
<!-- O endereço deste link contém um código secreto: nunca repassar para outros sites. -->
<meta name="referrer" content="no-referrer" />
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self'; style-src 'self' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data:; connect-src 'self'; base-uri 'none'; form-action 'none'" />
<title>Frete — Delas pra Elas</title>
<link rel="stylesheet" href="/frete.css" />
</head>
<body>
<main id="raiz" class="moldura">
  <p class="carregando">Abrindo…</p>
</main>
<noscript><p class="carregando">Para ver o seu frete, ative o JavaScript do navegador.</p></noscript>
<script src="/frete.js"></script>
</body>
</html>
`,
  },
  "/frete.css": {
    tipo: "text/css; charset=utf-8",
    etag: "b68e0a5b77443bac",
    corpo: `@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600&family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,700&display=swap');

/* Estilo da logo: marfim, dourado e marrom, serifa clássica (o mesmo da Minha central). */

:root {
  --bg: #FBF8F1;
  --surface: #FFFEFB;
  --ink: #452E10;
  --ink-soft: #7B6448;
  --ink-faint: #A8977F;
  --line: #E9DFCC;
  --rose: #946A24;      /* bronze: botões e links (contraste bom com texto branco) */
  --rose-soft: #F5EAD5;
  --gold: #BF8635;      /* dourado da logo: enfeites e seleção */
  --green: #4C6B3C;
  --green-soft: #E8EFE0;
  --amber: #8A5A12;
  --amber-soft: #F5EAD5;
  --red: #A2402E;
  --red-soft: #F8E6E1;
  --sans: "DM Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  --display: "Cormorant Garamond", Garamond, Georgia, serif;
}

* { box-sizing: border-box; -webkit-tap-highlight-color: transparent; }
.preco, .valor, .cep, .resumo strong, .pedido .linha, .opcao .preco { font-variant-numeric: lining-nums tabular-nums; }
html, body { margin: 0; padding: 0; background: var(--bg); color: var(--ink); font-family: var(--sans); font-variant-numeric: lining-nums; }
button, input, textarea { font-family: inherit; }
button { cursor: pointer; }
button:focus-visible, input:focus-visible, textarea:focus-visible, a:focus-visible { outline: 2px solid var(--rose); outline-offset: 2px; }
@media (prefers-reduced-motion: reduce) { * { transition: none !important; animation: none !important; } }

.moldura { max-width: 480px; margin: 0 auto; min-height: 100vh; padding: 22px 20px 48px; }
.carregando { text-align: center; color: var(--ink-soft); padding: 60px 0; }

.marca { font-family: var(--display); font-weight: 600; font-size: 21px; letter-spacing: .2em; text-transform: uppercase; line-height: 1.2; margin: 0; }
.marca::after { content: ""; display: block; width: 46px; height: 1.5px; background: var(--gold); margin-top: 10px; }
.sub { color: var(--ink-soft); font-size: 15px; margin: 6px 0 0; }

.ola { font-family: var(--display); font-weight: 500; font-size: 34px; margin: 26px 0 6px; line-height: 1.1; }
.texto { font-size: 15px; color: var(--ink-soft); line-height: 1.55; margin: 0 0 14px; }
.pequeno { font-size: 13px; color: var(--ink-soft); line-height: 1.5; margin: 10px 0 0; }

.cartao { background: var(--surface); border: 1px solid var(--line); border-radius: 12px; padding: 16px; margin-top: 14px; }
.cartao h2 { font-family: var(--display); font-size: 25px; font-weight: 600; margin: 0 0 10px; }

.pacote { display: inline-block; background: #F1ECE2; color: var(--ink-soft); font-size: 13px; padding: 5px 10px; border-radius: 20px; margin-bottom: 4px; }

label { display: block; font-size: 13px; color: var(--ink-soft); margin: 14px 0 6px; }
label:first-child { margin-top: 0; }
input[type=text], input[type=tel], input[type=email], input[type=search], input:not([type]) {
  width: 100%; background: var(--surface); border: 1px solid var(--line); border-radius: 9px;
  padding: 13px; font-size: 16px; color: var(--ink);
}
.cep { font-family: var(--display); font-weight: 600; font-size: 26px; letter-spacing: 1px; }
.dupla { display: flex; gap: 10px; }
.dupla > div { flex: 1; min-width: 0; }
.dupla > .estreito { flex: 0 0 38%; }

.botao {
  width: 100%; background: var(--rose); color: #fff; border: none; border-radius: 10px;
  padding: 15px 16px; font-size: 16px; font-weight: 500; margin-top: 18px;
}
.botao[disabled] { opacity: .55; cursor: default; }
.botao.claro { background: none; color: var(--ink-soft); border: 1px solid var(--line); font-weight: 400; margin-top: 10px; padding: 13px 16px; font-size: 15px; }
.link { background: none; border: none; color: var(--rose); font-size: 14px; padding: 6px 0; text-decoration: underline; text-underline-offset: 3px; }

.erro { background: var(--red-soft); color: var(--red); font-size: 14px; line-height: 1.45; padding: 11px 13px; border-radius: 9px; margin-top: 14px; }
.aviso { background: var(--amber-soft); color: var(--amber); font-size: 14px; line-height: 1.45; padding: 11px 13px; border-radius: 9px; margin-top: 14px; }
.ok { background: var(--green-soft); color: var(--green); font-size: 15px; line-height: 1.45; padding: 12px 14px; border-radius: 9px; margin-top: 14px; font-weight: 500; }

.opcoes { display: grid; gap: 10px; margin-top: 4px; }
.opcao {
  display: flex; align-items: center; justify-content: space-between; gap: 12px; width: 100%; text-align: left;
  background: var(--surface); border: 1.5px solid var(--line); border-radius: 12px; padding: 14px; color: var(--ink);
}
.opcao[aria-pressed=true] { border-color: var(--gold); background: var(--rose-soft); }
.opcao .nome { font-size: 16px; font-weight: 500; }
.opcao .prazo { font-size: 13px; color: var(--ink-soft); margin-top: 2px; }
.opcao .preco { font-family: var(--display); font-weight: 600; font-size: 24px; white-space: nowrap; }

.resumo { display: flex; justify-content: space-between; gap: 12px; align-items: baseline; font-size: 15px; padding: 6px 0; }
.resumo strong { font-family: var(--display); font-size: 26px; font-weight: 600; }

.pix { text-align: center; }
.pix img { width: 220px; height: 220px; max-width: 100%; image-rendering: pixelated; border: 1px solid var(--line); border-radius: 10px; padding: 8px; background: #fff; }
.pix .valor { font-family: var(--display); font-weight: 600; font-size: 34px; margin: 10px 0 2px; }
.codigo {
  width: 100%; height: 92px; resize: none; border: 1px solid var(--line); border-radius: 9px; padding: 10px;
  font-size: 12px; color: var(--ink-soft); background: #fff; word-break: break-all; margin-top: 10px;
}

.passos { list-style: none; padding: 0; margin: 4px 0 0; }
.passos li { display: flex; gap: 12px; align-items: flex-start; padding: 9px 0; color: var(--ink-faint); font-size: 15px; }
.passos li .bola { width: 22px; height: 22px; border-radius: 22px; border: 1.5px solid var(--line); flex: 0 0 22px; text-align: center; line-height: 19px; font-size: 12px; color: #fff; background: var(--surface); }
.passos li.feito { color: var(--ink); }
.passos li.feito .bola { background: var(--green); border-color: var(--green); }
.passos li.agora { color: var(--ink); font-weight: 500; }
.passos li.agora .bola { border-color: var(--rose); background: var(--rose-soft); }
.passos small { display: block; font-weight: 400; color: var(--ink-soft); font-size: 13px; margin-top: 1px; }

.rastreio { display: flex; align-items: center; justify-content: space-between; gap: 10px; background: #F1ECE2; border-radius: 9px; padding: 11px 12px; margin-top: 12px; }
.rastreio code { font-size: 15px; letter-spacing: .5px; word-break: break-all; }
.rastreio button { background: none; border: none; color: var(--rose); font-size: 14px; padding: 4px 2px; flex: 0 0 auto; }

a.botao { display: block; text-align: center; text-decoration: none; }

.toast { position: fixed; bottom: 22px; left: 50%; transform: translateX(-50%); background: var(--ink); color: #fff; font-size: 14px; padding: 10px 16px; border-radius: 8px; z-index: 10; max-width: calc(100% - 40px); }
.rodape { text-align: center; color: var(--ink-faint); font-size: 12px; margin-top: 28px; }

/* Pedido (peças + frete) e formas de pagamento */
.pedido .linha { display: flex; justify-content: space-between; gap: 12px; align-items: baseline; font-size: 15px; padding: 5px 0; border-bottom: 1px dashed var(--line); }
.pedido .linha:last-child { border-bottom: 0; }
.pedido .linha.total { font-size: 17px; padding-top: 10px; }
.pedido .linha.total strong { font-family: var(--display); font-size: 26px; font-weight: 600; }
.formas { list-style: none; margin: 8px 0 14px; padding: 0; text-align: left; font-size: 15px; }
.formas li { padding: 6px 0 6px 26px; position: relative; }
.formas li::before { content: "✓"; position: absolute; left: 4px; color: var(--ok, #2f7d4f); font-weight: 700; }
.pedido .linha.brinde { color: var(--green); }
.rodape a { color: var(--rose); }
`,
  },
  "/frete.js": {
    tipo: "text/javascript; charset=utf-8",
    etag: "5d3cfc743e3d9ec3",
    corpo: `/* ─────────────────────────────────────────────────────────────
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
    var m = location.pathname.match(/\\/f\\/([A-Za-z0-9_-]{32})\\/?$/);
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

  function soDigitos(v) { return String(v || '').replace(/\\D/g, ''); }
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
    if (c.length !== 11 || /^(\\d)\\1{10}$/.test(c)) return false;
    function calc(base) {
      var soma = 0;
      for (var i = 0; i < base; i += 1) soma += Number(c[i]) * (base + 1 - i);
      var r = (soma * 10) % 11;
      return r === 10 ? 0 : r;
    }
    return calc(9) === Number(c[9]) && calc(10) === Number(c[10]);
  }
  function emailOk(v) { return /^[^\\s@]+@[^\\s@]+\\.[^\\s@]{2,}$/.test(String(v || '').trim()); }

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
      var rotulo = /^brinde\\b/i.test(b.nome) ? b.nome : 'Brinde: ' + b.nome;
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
      if (f.nome.trim().split(/\\s+/).filter(Boolean).length < 2) { nome.el.focus(); return 'Digite seu nome completo (nome e sobrenome).'; }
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
        return seguro && u.protocol === 'https:' && !u.port && !u.username && !u.password && /^(www\\.|sandbox\\.)?asaas\\.com$/.test(u.hostname) ? seguro : '';
      }
      return seguro && /(^|\\.)mercadopago\\.(com|com\\.br|com\\.ar|com\\.mx|com\\.co|com\\.pe|com\\.uy|com\\.ve|cl)$/.test(new URL(seguro).hostname) ? seguro : '';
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
`,
  },
  "/central.html": {
    tipo: "text/html; charset=utf-8",
    etag: "fdc7dbae8caf7d8c",
    corpo: `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
<meta name="theme-color" content="#FBF8F1" />
<meta name="robots" content="noindex, nofollow" />
<meta name="apple-mobile-web-app-title" content="Delas pra Elas" />
<title>Minha central · Delas pra Elas</title>
<link rel="stylesheet" href="/central.css" />
</head>
<body>
<div id="central"><p class="abrindo">Abrindo a sua central…</p></div>
<noscript><p class="abrindo">Para usar a sua central, ative o JavaScript do navegador.</p></noscript>
<script src="/biblioteca.js"></script>
<script src="/central.js"></script>
</body>
</html>
`,
  },
  "/central.css": {
    tipo: "text/css; charset=utf-8",
    etag: "8ed146ce789a9f9f",
    corpo: `/* ─────────────────────────────────────────────────────────────
   Minha central (área da cliente) — Delas para Elas, brechó & outlet
   Estilo da logo do Instagram: marfim, dourado e marrom, serifa clássica e a flor de pétalas em coração.
   Duas coisas dão a cara da página: o selo da logo pendurado num fio dourado (como etiqueta de brechó) na entrada,
   e as peças da sacolinha como etiquetas de roupa (ponta, furo, preço). O resto fica quieto.
   ───────────────────────────────────────────────────────────── */
@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,700&display=swap');

/* cores tiradas da logo: marfim do fundo, dourado da flor e dos aros, marrom das letras */
:root {
  --papel: #FBF8F1;
  --branco: #FFFEFB;
  --tinta: #452E10;
  --tinta-suave: #7B6448;
  --tinta-fraca: #A8977F;
  --linha: #E9DFCC;
  --ouro: #BF8635;
  --bronze: #946A24;
  --bronze-escuro: #7A561A;
  --ouro-claro: #F5EAD5;
  --musgo: #4C6B3C;
  --musgo-claro: #E8EFE0;
  --tijolo: #A2402E;
  --tijolo-claro: #F8E6E1;
  --sans: "DM Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  --serif: "Cormorant Garamond", "Cormorant", Garamond, Georgia, serif;
}

* { box-sizing: border-box; -webkit-tap-highlight-color: transparent; }
/* números de preço alinhados (a Cormorant usa algarismos "antigos" por padrão) */
.preco, .valor, .a-pagar strong, .codigo-input, .conta, .lista-simples { font-variant-numeric: lining-nums tabular-nums; }
html, body { margin: 0; padding: 0; background: var(--papel); color: var(--tinta); font: 16px/1.5 var(--sans); font-variant-numeric: lining-nums; }
button, input, select { font: inherit; color: inherit; }
button { cursor: pointer; }
a { color: var(--bronze); text-underline-offset: 3px; }
:focus-visible { outline: 2px solid var(--bronze); outline-offset: 2px; }
@media (prefers-reduced-motion: reduce) { * { transition: none !important; animation: none !important; } }
.abrindo { margin: 0; padding: 60px 24px; text-align: center; color: var(--tinta-suave); }
.so-leitor { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }

/* ── entrada ─────────────────────────────────────────────── */
.entrada { min-height: 100vh; display: flex; flex-direction: column; align-items: center; padding: 0 20px 40px; }
/* o selo da logo pendurado num fio dourado, como etiqueta de brechó (balança uma vez ao abrir) */
.pendurado { position: relative; padding-top: 64px; transform-origin: 50% 0; animation: balanco 1.8s ease-out 1; }
.pendurado::before { content: ""; position: absolute; left: 50%; top: 0; width: 1.5px; height: 76px; background: var(--ouro); transform: translateX(-50%); }
@keyframes balanco { 0% { transform: rotate(-5deg); } 35% { transform: rotate(3deg); } 65% { transform: rotate(-1.2deg); } 100% { transform: rotate(0); } }
.selo { display: block; width: min(68vw, 250px); height: auto; border-radius: 50%; background: var(--branco); box-shadow: 0 14px 34px -20px rgba(69, 46, 16, .45); }
svg .anel, svg .traco { fill: none; stroke: var(--ouro); stroke-linecap: round; }
svg .ouro { fill: var(--ouro); }
svg .miolo { fill: var(--branco); stroke: var(--ouro); }
.selo text { font-family: var(--serif); font-weight: 600; fill: var(--tinta); letter-spacing: 4.2px; }
.cartao-entrada { width: 100%; max-width: 400px; margin-top: 26px; background: var(--branco); border: 1px solid var(--linha); border-radius: 18px; padding: 24px 22px 22px; }
.cartao-entrada h1 { font-family: var(--serif); font-weight: 500; font-size: 32px; line-height: 1.05; margin: 0 0 6px; text-align: center; }
.cartao-entrada .texto { text-align: center; }
.ou { display: flex; align-items: center; gap: 12px; color: var(--tinta-fraca); font-size: 13px; margin: 20px 0 4px; }
.ou::before, .ou::after { content: ""; flex: 1; height: 1px; background: var(--linha); }
.google { display: flex; align-items: center; justify-content: center; gap: 10px; width: 100%; background: var(--branco); color: var(--tinta); border: 1px solid var(--linha); border-radius: 12px; padding: 13px 16px; font-weight: 500; text-decoration: none; margin-top: 18px; }
.google:hover { border-color: var(--ouro); }
.google svg { width: 18px; height: 18px; flex: 0 0 18px; }
.codigo-input { font-family: var(--serif); font-size: 34px; font-weight: 600; letter-spacing: 10px; text-align: center; }
.rodape-entrada { color: var(--tinta-fraca); font-size: 13px; text-align: center; margin-top: 22px; max-width: 360px; }
.coracao { display: block; width: 14px; height: 14px; margin: 14px auto 0; fill: var(--ouro); }

/* ── texto e formulários ─────────────────────────────────── */
.texto { color: var(--tinta-suave); font-size: 15px; line-height: 1.55; margin: 0 0 12px; }
.pequeno { color: var(--tinta-suave); font-size: 13px; line-height: 1.5; margin: 8px 0 0; }
label.rotulo { display: block; font-size: 13px; color: var(--tinta-suave); margin: 16px 0 6px; }
.campo { width: 100%; background: var(--branco); border: 1px solid var(--linha); border-radius: 10px; padding: 12px 13px; font-size: 16px; }
.campo:focus { border-color: var(--bronze); outline: none; box-shadow: 0 0 0 3px var(--ouro-claro); }
.campo[readonly] { background: transparent; color: var(--tinta-suave); }
.duas { display: grid; grid-template-columns: 1fr 1fr; gap: 0 12px; }
.tres { display: grid; grid-template-columns: 1.4fr .8fr .6fr; gap: 0 12px; }
.botao { display: block; width: 100%; background: var(--bronze); color: #fff; border: 0; border-radius: 12px; padding: 15px 18px; font-size: 16px; font-weight: 500; text-align: center; text-decoration: none; margin-top: 18px; }
.botao:hover { background: var(--bronze-escuro); }
.botao[disabled] { opacity: .55; cursor: default; }
.botao.secundario { background: transparent; color: var(--tinta); border: 1px solid var(--linha); font-weight: 400; }
.botao.secundario:hover { border-color: var(--tinta-fraca); }
.link { background: none; border: 0; padding: 6px 0; color: var(--bronze); text-decoration: underline; text-underline-offset: 3px; font-size: 14px; }
.aviso { border-radius: 10px; padding: 11px 13px; font-size: 14px; line-height: 1.45; margin-top: 14px; }
.aviso.erro { background: var(--tijolo-claro); color: var(--tijolo); }
.aviso.ok { background: var(--musgo-claro); color: var(--musgo); }
.aviso.atencao { background: var(--ouro-claro); color: var(--bronze-escuro); }

/* ── moldura da central ──────────────────────────────────── */
.moldura { max-width: 1040px; margin: 0 auto; padding: 0 20px 110px; }
.topo { display: flex; align-items: center; justify-content: space-between; padding: 18px 0 6px; }
.marca { display: flex; align-items: center; gap: 10px; font-family: var(--serif); font-weight: 600; font-size: 17px; letter-spacing: .2em; text-transform: uppercase; margin: 0; }
.marca svg { width: 30px; height: 30px; flex: 0 0 30px; }
.topo .quem { font-size: 14px; color: var(--tinta-suave); }
.conteudo { max-width: 620px; }
.ola { font-family: var(--serif); font-weight: 500; font-size: 42px; line-height: 1.02; margin: 26px 0 8px; }
.lead { font-size: 17px; color: var(--tinta-suave); margin: 0 0 6px; }
.lead strong { color: var(--tinta); font-weight: 500; }
h2.secao { font-family: var(--serif); font-weight: 600; font-size: 26px; margin: 34px 0 4px; }
.secao + .texto { margin-top: 2px; }

/* navegação: barra embaixo no celular, coluna à esquerda no computador */
.abas { position: fixed; left: 0; right: 0; bottom: 0; z-index: 5; display: grid; grid-template-columns: repeat(4, 1fr); background: rgba(251, 248, 241, .96); backdrop-filter: blur(10px); border-top: 1px solid var(--linha); padding: 6px 6px calc(6px + env(safe-area-inset-bottom)); }
.abas button { display: flex; flex-direction: column; align-items: center; gap: 3px; background: none; border: 0; padding: 7px 2px; border-radius: 10px; font-size: 12px; color: var(--tinta-suave); }
.abas button svg { width: 22px; height: 22px; fill: none; stroke: currentColor; stroke-width: 1.6; stroke-linecap: round; stroke-linejoin: round; }
.abas button[aria-current=page] { color: var(--bronze); font-weight: 500; }
.abas .bolinha { position: relative; }
.abas .bolinha::after { content: ""; position: absolute; top: -1px; right: -3px; width: 8px; height: 8px; border-radius: 50%; background: var(--ouro); border: 2px solid var(--papel); }

@media (min-width: 860px) {
  .moldura { display: grid; grid-template-columns: 210px 1fr; gap: 0 56px; padding-bottom: 60px; }
  .topo { grid-column: 1 / -1; padding-top: 28px; border-bottom: 1px solid var(--linha); padding-bottom: 18px; }
  .abas { position: sticky; top: 24px; align-self: start; grid-template-columns: 1fr; gap: 4px; background: none; backdrop-filter: none; border: 0; padding: 30px 0 0; }
  .abas button { flex-direction: row; gap: 12px; padding: 11px 12px; font-size: 15px; text-align: left; }
  .abas button[aria-current=page] { background: var(--ouro-claro); }
  .ola { margin-top: 34px; }
  .cartao .botao { max-width: 340px; }
  .fechamento .botao { flex: 0 1 340px; margin-left: auto; }
}

/* ── a sacolinha: peças como etiquetas ───────────────────── */
.live { font-size: 13px; color: var(--tinta-suave); margin: 22px 0 8px; }
.etiquetas { list-style: none; margin: 0; padding: 0; display: grid; gap: 10px; }
.etiquetas li { filter: drop-shadow(0 0 .7px rgba(191, 134, 53, .95)) drop-shadow(0 4px 6px rgba(69, 46, 16, .06)); }
.etiqueta { position: relative; display: flex; align-items: center; gap: 14px; min-height: 66px; padding: 12px 18px 12px 46px; background: var(--branco); clip-path: polygon(22px 0, 100% 0, 100% 100%, 22px 100%, 0 50%); border-radius: 0 12px 12px 0; cursor: pointer; transition: background .15s; }
.etiqueta::before { /* o furo */ content: ""; position: absolute; left: 17px; top: 50%; width: 11px; height: 11px; margin-top: -5.5px; border-radius: 50%; background: var(--papel); box-shadow: inset 0 0 0 1.5px var(--ouro); }
.etiqueta .nome { flex: 1; min-width: 0; font-size: 15px; line-height: 1.35; }
.etiqueta .nome small { display: block; color: var(--tinta-suave); font-size: 12.5px; margin-top: 2px; }
.etiqueta .preco { font-family: var(--serif); font-weight: 600; font-size: 23px; white-space: nowrap; }
.etiqueta input { position: absolute; opacity: 0; pointer-events: none; }
.etiqueta .marcador { flex: 0 0 22px; width: 22px; height: 22px; border-radius: 7px; border: 1.5px solid var(--linha); display: grid; place-items: center; background: var(--branco); }
.etiqueta .marcador svg { width: 14px; height: 14px; stroke: #fff; stroke-width: 2.4; fill: none; opacity: 0; }
.etiqueta.marcada .marcador { background: var(--bronze); border-color: var(--bronze); }
.etiqueta.marcada .marcador svg { opacity: 1; }
/* a peça que ela tirou deste envio fica apagada (o normal é ir tudo) */
.etiqueta:not(.marcada):not(.fixa) { background: #F6F1E7; }
.etiqueta:not(.marcada):not(.fixa) .nome, .etiqueta:not(.marcada):not(.fixa) .preco { color: var(--tinta-fraca); }
.etiqueta:not(.marcada):not(.fixa) .preco { text-decoration: line-through; text-decoration-thickness: 1px; }
.etiqueta:has(input:focus-visible) { outline: 2px solid var(--bronze); outline-offset: -4px; }
.etiqueta.brinde { background: var(--musgo-claro); cursor: default; }
.etiqueta.brinde .preco { color: var(--musgo); }
.etiqueta.fixa { cursor: default; }

/* o total e o botão ficam presos embaixo enquanto ela rola as etiquetas */
.fechamento { position: sticky; bottom: calc(66px + env(safe-area-inset-bottom)); z-index: 3; display: flex; align-items: center; gap: 14px; background: var(--papel); border-top: 1px solid var(--linha); padding: 12px 0; margin-top: 14px; }
.fechamento .a-pagar { margin: 0; flex: 0 0 auto; display: flex; flex-direction: column; font-size: 12.5px; color: var(--tinta-suave); line-height: 1.2; }
.fechamento .a-pagar strong { font-family: var(--serif); font-weight: 600; font-size: 28px; color: var(--tinta); }
.fechamento .botao { margin: 0; flex: 1; padding: 14px 12px; }
@media (min-width: 860px) { .fechamento { bottom: 0; } }
.conta { margin-top: 18px; padding-top: 12px; border-top: 1px dashed var(--linha); }
.conta .linha { display: flex; justify-content: space-between; gap: 12px; font-size: 15px; padding: 3px 0; color: var(--tinta-suave); }
.conta .verde { color: var(--musgo); }

/* ── cartões (frete em aberto, envios, pagamentos) ───────── */
.cartao { background: var(--branco); border: 1px solid var(--linha); border-radius: 16px; padding: 18px; margin-top: 14px; }
.cartao.destaque { border-color: var(--ouro); box-shadow: 0 0 0 3px var(--ouro-claro); }
.cartao h3 { font-family: var(--serif); font-weight: 600; font-size: 24px; margin: 0 0 4px; }
.cartao .meta { font-size: 13.5px; color: var(--tinta-suave); margin: 0; }
.cartao .valor { font-family: var(--serif); font-weight: 600; font-size: 28px; margin: 10px 0 0; }
.selo-status { display: inline-block; font-size: 12.5px; font-weight: 500; padding: 4px 10px; border-radius: 20px; background: var(--ouro-claro); color: var(--bronze-escuro); margin-bottom: 10px; }
.selo-status.verde { background: var(--musgo-claro); color: var(--musgo); }
.selo-status.neutro { background: #F1ECE2; color: var(--tinta-suave); }
.selo-status.rosa { background: var(--ouro-claro); color: var(--bronze-escuro); border: 1px solid var(--ouro); }

/* passos do envio: pago → etiqueta → postado → entregue */
.trilha { list-style: none; display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; margin: 14px 0 4px; padding: 0; }
.trilha li { font-size: 12px; color: var(--tinta-fraca); padding-top: 10px; border-top: 3px solid var(--linha); }
.trilha li.feito { color: var(--tinta); border-top-color: var(--musgo); }
.trilha li.agora { color: var(--tinta); font-weight: 500; border-top-color: var(--ouro); }
.rastreio { display: flex; align-items: center; justify-content: space-between; gap: 10px; background: var(--papel); border-radius: 10px; padding: 10px 12px; margin-top: 12px; font-size: 14px; }
.rastreio code { font-size: 15px; letter-spacing: .5px; word-break: break-all; }

.lista-simples { list-style: none; margin: 8px 0 0; padding: 0; }
.lista-simples li { display: flex; justify-content: space-between; gap: 12px; padding: 11px 0; border-bottom: 1px solid var(--linha); font-size: 15px; }
.lista-simples li span:last-child { white-space: nowrap; color: var(--tinta-suave); }
.vazio { text-align: center; padding: 34px 18px; color: var(--tinta-suave); border: 1.5px dashed var(--linha); border-radius: 16px; margin-top: 16px; }
.vazio strong { display: block; font-family: var(--serif); font-weight: 600; font-size: 24px; color: var(--tinta); margin-bottom: 4px; }
details.historico { margin-top: 26px; }
details.historico summary { cursor: pointer; color: var(--tinta-suave); font-size: 15px; padding: 6px 0; }

.toast { position: fixed; left: 50%; bottom: calc(86px + env(safe-area-inset-bottom)); transform: translateX(-50%); z-index: 10; background: var(--tinta); color: #fff; font-size: 14px; padding: 10px 16px; border-radius: 10px; max-width: calc(100% - 40px); }
@media (min-width: 860px) { .toast { bottom: 28px; } }

/* ── aviso de live ───────────────────────────────────────── */
.ao-vivo { display: flex; align-items: center; gap: 12px; margin-top: 18px; padding: 12px 14px; border: 1px solid var(--linha); border-radius: 14px; background: var(--branco); color: var(--tinta); text-decoration: none; }
.ao-vivo-texto { flex: 1; min-width: 0; display: flex; flex-direction: column; line-height: 1.3; }
.ao-vivo-texto strong { font-weight: 500; font-size: 15px; }
.ao-vivo-texto small { font-size: 13px; color: var(--tinta-suave); }
.ao-vivo-texto small a { color: var(--bronze); }
.ao-vivo .pulso { position: relative; flex: 0 0 12px; width: 12px; height: 12px; border-radius: 50%; background: var(--tijolo); }
.ao-vivo .pulso::after { content: ""; position: absolute; inset: -5px; border-radius: 50%; border: 2px solid var(--tijolo); opacity: 0; animation: pulso 1.6s ease-out infinite; }
.ao-vivo .pulso.parado { background: var(--tinta-fraca); }
.ao-vivo .pulso.parado::after { display: none; }
@keyframes pulso { 0% { transform: scale(.6); opacity: .8; } 100% { transform: scale(1.5); opacity: 0; } }
.ao-vivo.ligada { border-color: var(--tijolo); background: var(--tijolo-claro); }
.ao-vivo.ligada strong { color: var(--tijolo); }
.ao-vivo-acao { flex: 0 0 auto; background: var(--tijolo); color: #fff; font-size: 14px; font-weight: 500; padding: 8px 14px; border-radius: 10px; }
.ao-vivo-entrada { width: 100%; max-width: 400px; }
.ao-vivo-entrada .ao-vivo { margin-top: 22px; }

/* ── entrar / primeiro acesso / criar conta ─────────────── */
.modos { display: grid; grid-template-columns: repeat(3, 1fr); gap: 4px; background: var(--papel); border: 1px solid var(--linha); border-radius: 12px; padding: 4px; margin: 18px 0 4px; }
.modos button { border: 0; background: none; border-radius: 9px; padding: 9px 2px; font-size: 13px; white-space: nowrap; color: var(--tinta-suave); }
.modos button.ativo { background: var(--branco); color: var(--tinta); font-weight: 500; box-shadow: 0 1px 3px rgba(69, 46, 16, .14); }
.aviso .link { padding: 0; font-size: inherit; }
`,
  },
};
