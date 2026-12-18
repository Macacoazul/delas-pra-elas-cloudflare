/**
 * Delas pra Elas — site-central.js
 * Parte do site, guardada como texto: a Minha central, a área da cliente (central.html, central.css e central.js)
 * — arquivos /central.html, /central.css, /central.js.
 *
 * Arquivo gerado por "npm run colar" (o texto de verdade fica nas pastas src/, app/ e site/ do projeto).
 * Cole o arquivo INTEIRO, num arquivo com o nome site-central.js no editor do Cloudflare. Não precisa mudar nada nele.
 *
 * O texto de cada página fica entre crases. As barras invertidas que aparecem antes de crases e de ${ são só o jeito
 * de escrever esse texto aqui dentro: o Worker entrega a página sem elas, igual ao arquivo da pasta site/.
 * "etag" é o código de verificação da página inteira (/api/saude confere se o texto colado bate com ele).
 */
export default {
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
  "/central.js": {
    tipo: "text/javascript; charset=utf-8",
    etag: "378173671049f682",
    corpo: `/* central.js — a Minha central (área da cliente)
   ARQUIVO GERADO por "npm run site" a partir da pasta app/. Não edite aqui: o código-fonte comentado fica lá. */
(() => {
  // app/react-global.js
  var R = window.React;
  var h = R.createElement;
  var {
    useState,
    useEffect,
    useMemo,
    useRef,
    useCallback,
    useReducer,
    useLayoutEffect,
    useContext,
    Fragment,
    Component,
  } = R;

  // app/react-dom-global.js
  var { createRoot } = window.ReactDOM;

  // app/central/central.jsx
  var fmt = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
  var brl = (centavos) => fmt.format((Number(centavos) || 0) / 100);
  var soDigitos = (v) => String(v || "").replace(/\\D/g, "");
  var dia = (iso) => (iso && /^\\d{4}-\\d{2}-\\d{2}$/.test(iso) ? \`\${iso.slice(8, 10)}/\${iso.slice(5, 7)}\` : "");
  var dataMs = (ms) =>
    ms ? new Date(ms).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric" }) : "";
  var plural = (n, um, varios) => \`\${n} \${n === 1 ? um : varios}\`;
  var mascaraCep = (v) => {
    const d = soDigitos(v).slice(0, 8);
    return d.length > 5 ? \`\${d.slice(0, 5)}-\${d.slice(5)}\` : d;
  };
  var mascaraTel = (v) => {
    let d = soDigitos(v);
    if (d.length > 11 && d.startsWith("55")) d = d.slice(2);
    d = d.slice(0, 11);
    if (d.length > 6) return \`(\${d.slice(0, 2)}) \${d.slice(2, d.length - 4)}-\${d.slice(d.length - 4)}\`;
    if (d.length > 2) return \`(\${d.slice(0, 2)}) \${d.slice(2)}\`;
    return d;
  };
  var mascaraCpf = (v) => {
    const d = soDigitos(v).slice(0, 11);
    if (d.length > 9) return \`\${d.slice(0, 3)}.\${d.slice(3, 6)}.\${d.slice(6, 9)}-\${d.slice(9)}\`;
    if (d.length > 6) return \`\${d.slice(0, 3)}.\${d.slice(3, 6)}.\${d.slice(6)}\`;
    if (d.length > 3) return \`\${d.slice(0, 3)}.\${d.slice(3)}\`;
    return d;
  };
  var linkSeguro = (url) => {
    if (!url) return "";
    try {
      const u = new URL(String(url || ""), location.origin);
      return u.protocol === "https:" || u.origin === location.origin ? u.href : "";
    } catch {
      return "";
    }
  };
  var whatsDaLoja = (tel) =>
    soDigitos(tel).length >= 10 ? \`https://wa.me/55\${soDigitos(tel).replace(/^55/, "")}\` : "";
  var ErroDaApi = class extends Error {
    constructor(msg, codigo, http, extra) {
      super(msg);
      this.codigo = codigo;
      this.http = http;
      this.extra = extra;
    }
  };
  async function chamar(metodo, caminho, corpo) {
    const opcoes = {
      method: metodo,
      credentials: "same-origin",
      cache: "no-store",
      headers: { Accept: "application/json" },
    };
    if (corpo !== void 0) {
      opcoes.headers["Content-Type"] = "application/json";
      opcoes.body = JSON.stringify(corpo);
    }
    let r;
    try {
      r = await fetch(\`/api/cliente\${caminho}\`, opcoes);
    } catch {
      throw new ErroDaApi("Sem conexão. Confira a internet e tente de novo.", "rede", 0);
    }
    let json = null;
    try {
      json = await r.json();
    } catch {
      json = null;
    }
    if (!r.ok || !json)
      throw new ErroDaApi(
        (json && json.erro) || "Não deu certo agora. Tente de novo em instantes.",
        (json && json.codigo) || "falha",
        r.status,
        json && json.extra,
      );
    return json;
  }
  var Icone = {
    sacola: () =>
      h(
        "svg",
        { viewBox: "0 0 24 24", "aria-hidden": "true" },
        h("path", { d: "M5 8h14l-1.2 11.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8z" }),
        h("path", { d: "M9 8V6.5a3 3 0 0 1 6 0V8" }),
      ),
    caixa: () =>
      h(
        "svg",
        { viewBox: "0 0 24 24", "aria-hidden": "true" },
        h("path", { d: "M3.5 7.5 12 3l8.5 4.5v9L12 21l-8.5-4.5z" }),
        h("path", { d: "M3.5 7.5 12 12l8.5-4.5M12 12v9" }),
      ),
    recibo: () =>
      h(
        "svg",
        { viewBox: "0 0 24 24", "aria-hidden": "true" },
        h("path", { d: "M6 3h12v18l-3-2-3 2-3-2-3 2z" }),
        h("path", { d: "M9 8h6M9 12h6" }),
      ),
    pessoa: () =>
      h(
        "svg",
        { viewBox: "0 0 24 24", "aria-hidden": "true" },
        h("circle", { cx: "12", cy: "8", r: "4" }),
        h("path", { d: "M4.5 21a7.5 7.5 0 0 1 15 0" }),
      ),
    check: () =>
      h("svg", { viewBox: "0 0 16 16", "aria-hidden": "true" }, h("path", { d: "M3.5 8.5 6.5 11.5 12.5 4.5" })),
    google: () =>
      h(
        "svg",
        { viewBox: "0 0 48 48", "aria-hidden": "true" },
        h("path", {
          fill: "#EA4335",
          d: "M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.6 5.4 2.6 13.3l7.9 6.1C12.4 13.7 17.7 9.5 24 9.5z",
        }),
        h("path", {
          fill: "#4285F4",
          d: "M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.3-4.6 6.9l7.4 5.8c4.3-4 6.9-9.9 6.9-17.2z",
        }),
        h("path", {
          fill: "#FBBC05",
          d: "M10.5 28.6c-.5-1.4-.8-3-.8-4.6s.3-3.2.8-4.6l-7.9-6.1C1 16.6 0 20.2 0 24s1 7.4 2.6 10.7l7.9-6.1z",
        }),
        h("path", {
          fill: "#34A853",
          d: "M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.4-5.8c-2.1 1.4-4.8 2.3-8.5 2.3-6.3 0-11.6-4.2-13.5-9.9l-7.9 6.1C6.6 42.6 14.6 48 24 48z",
        }),
      ),
  };
  var PETALA = "M0 -8C-6 -18 -26 -24 -24 -44C-22 -60 -5 -62 0 -50C5 -62 22 -60 24 -44C26 -24 6 -18 0 -8Z";
  var CORACAO =
    "M0 6C-7 0 -12 -4 -12 -9C-12 -13 -9 -15.5 -6 -15.5C-3.5 -15.5 -1.5 -14 0 -12C1.5 -14 3.5 -15.5 6 -15.5C9 -15.5 12 -13 12 -9C12 -4 7 0 0 6Z";
  function Flor({ escala = 1, fio = 1.4 }) {
    return h(
      "g",
      { transform: \`scale(\${escala})\` },
      [0, 45, 90, 135, 180, 225, 270, 315].map((a) =>
        h("path", { key: a, class: "traco", "stroke-width": fio, d: PETALA, transform: \`rotate(\${a})\` }),
      ),
      Array.from({ length: 16 }, (_, i) =>
        h("line", {
          key: i,
          class: "traco",
          "stroke-width": fio * 0.7,
          x1: "0",
          y1: "-10",
          x2: "0",
          y2: i % 2 ? -22 : -31,
          transform: \`rotate(\${i * 22.5})\`,
        }),
      ),
      h("circle", { r: "7.5", class: "miolo", "stroke-width": fio * 1.1 }),
      h("circle", { r: "3.8", class: "ouro" }),
    );
  }
  function Selo() {
    return h(
      "svg",
      { class: "selo", viewBox: "0 0 300 300", role: "img", "aria-label": "Delas para Elas, brechó e outlet" },
      h("circle", { class: "anel", cx: "150", cy: "150", r: "146", "stroke-width": "1.6" }),
      h("path", { class: "anel", d: "M134.6 287.1A138 138 0 1 1 165.4 287.1", "stroke-width": "1.3" }),
      h(
        "defs",
        null,
        h("path", { id: "arco-de-cima", d: "M46 150A104 104 0 0 1 254 150" }),
        h("path", { id: "arco-de-baixo", d: "M28 150A122 122 0 0 0 272 150" }),
      ),
      h(
        "text",
        { "font-size": "23" },
        h("textPath", { href: "#arco-de-cima", startOffset: "50%", "text-anchor": "middle" }, "DELAS PARA ELAS"),
      ),
      h(
        "text",
        { "font-size": "19" },
        h("textPath", { href: "#arco-de-baixo", startOffset: "50%", "text-anchor": "middle" }, "BRECHÓ & OUTLET"),
      ),
      h("circle", { class: "ouro", cx: "47", cy: "150", r: "4.5" }),
      h("circle", { class: "ouro", cx: "253", cy: "150", r: "4.5" }),
      h("g", { transform: "translate(150 150)" }, h(Flor, { escala: 1.02 })),
      h("path", { class: "ouro", d: CORACAO, transform: "translate(150 290) scale(.9)" }),
    );
  }
  var FlorPequena = () =>
    h("svg", { viewBox: "-64 -64 128 128", "aria-hidden": "true", class: "selo-flor" }, h(Flor, { fio: 4 }));
  function useLive() {
    const [live, setLive] = useState(null);
    useEffect(() => {
      const ler = () => {
        if (document.hidden) return;
        chamar("GET", "/live").then(setLive, () => {});
      };
      ler();
      const i = setInterval(ler, 6e4);
      document.addEventListener("visibilitychange", ler);
      return () => {
        clearInterval(i);
        document.removeEventListener("visibilitychange", ler);
      };
    }, []);
    return live;
  }
  function AvisoDeLive({ live }) {
    if (!live) return null;
    const insta = linkSeguro(live.instagram);
    if (live.aoVivo) {
      const conteudo = h(
        Fragment,
        null,
        h("span", { class: "pulso", "aria-hidden": "true" }),
        h(
          "span",
          { class: "ao-vivo-texto" },
          h("strong", null, "Estamos ao vivo agora"),
          h("small", null, "Corre pra live: as peças saem rapidinho."),
        ),
        insta && h("span", { class: "ao-vivo-acao" }, "Assistir"),
      );
      return insta
        ? h(
            "a",
            { class: "ao-vivo ligada", href: insta, target: "_blank", rel: "noopener noreferrer", role: "status" },
            conteudo,
          )
        : h("div", { class: "ao-vivo ligada", role: "status" }, conteudo);
    }
    return h(
      "div",
      { class: "ao-vivo", role: "status" },
      h("span", { class: "pulso parado", "aria-hidden": "true" }),
      h(
        "span",
        { class: "ao-vivo-texto" },
        h("strong", null, "Nenhuma live agora"),
        insta
          ? h(
              "small",
              null,
              "Acompanhe o",
              " ",
              h("a", { href: insta, target: "_blank", rel: "noopener noreferrer" }, "Instagram da loja"),
              " ",
              "para saber da próxima.",
            )
          : h("small", null, "Quando a loja entrar ao vivo, o aviso aparece aqui."),
      ),
    );
  }
  var ERROS_DA_VOLTA = {
    sem_cadastro: "Não deu para criar a conta com esse e-mail do Google. Tente criar a conta com e-mail e senha.",
    google_cancelado: "A entrada com o Google foi cancelada.",
    google_expirou: "A entrada com o Google demorou demais. Tente de novo.",
    google_falhou: "O Google não confirmou a entrada. Tente de novo ou receba um código no e-mail.",
    google_desligado: "A entrada com o Google ainda não foi ligada pela loja. Use o código no e-mail.",
    muitas_tentativas: "Muitas tentativas seguidas. Espere uns 15 minutos e tente de novo.",
  };
  var MODOS = [
    ["entrar", "Entrar"],
    ["primeiro", "Primeiro acesso"],
    ["criar", "Criar conta"],
  ];
  function Entrada({ aoEntrar, erroInicial, live }) {
    const [metodos, setMetodos] = useState(null);
    const [modo, setModo] = useState("entrar");
    const [f, setF] = useState({
      identificador: "",
      senha: "",
      cpf: "",
      nome: "",
      email: "",
      whatsapp: "",
      instagram: "",
      senha2: "",
    });
    const [codigo, setCodigo] = useState("");
    const [msg, setMsg] = useState(erroInicial ? { tipo: "erro", texto: erroInicial } : null);
    const [ocupado, setOcupado] = useState(false);
    const [verSenha, setVerSenha] = useState(false);
    const campoCodigo = useRef(null);
    useEffect(() => {
      if (modo === "codigo" && campoCodigo.current) campoCodigo.current.focus();
    }, [modo]);
    useEffect(() => {
      chamar("GET", "/metodos").then(setMetodos, () => setMetodos({ google: false, email: false, senha: true }));
    }, []);
    const mudar = (campo2, mascara) => (e) => {
      const v = mascara ? mascara(e.currentTarget.value) : e.currentTarget.value;
      setF((x) => ({ ...x, [campo2]: v }));
    };
    const irPara = (m) => {
      setModo(m);
      setMsg(null);
    };
    async function enviar(caminho, corpo) {
      setOcupado(true);
      setMsg(null);
      try {
        await chamar("POST", caminho, corpo);
        aoEntrar();
      } catch (e) {
        const resta = e.extra && e.extra.restantes;
        setMsg({
          tipo: "erro",
          texto: resta ? \`\${e.message} (\${plural(resta, "tentativa restante", "tentativas restantes")})\` : e.message,
          codigo: e.codigo,
        });
        setOcupado(false);
      }
    }
    const submeter = (ev) => {
      ev.preventDefault();
      if (modo === "entrar") return enviar("/entrar-senha", { identificador: f.identificador.trim(), senha: f.senha });
      if (modo === "primeiro") {
        if (f.senha.length < 8)
          return setMsg({ tipo: "erro", texto: "A senha nova precisa ter pelo menos 8 caracteres." });
        if (f.senha !== f.senha2) return setMsg({ tipo: "erro", texto: "As duas senhas não estão iguais." });
        return enviar("/primeiro-acesso", {
          identificador: f.identificador.trim(),
          cpf: soDigitos(f.cpf),
          senha: f.senha,
        });
      }
      if (modo === "criar") {
        if (f.senha.length < 8) return setMsg({ tipo: "erro", texto: "A senha precisa ter pelo menos 8 caracteres." });
        if (f.senha !== f.senha2) return setMsg({ tipo: "erro", texto: "As duas senhas não estão iguais." });
        return enviar("/criar-conta", {
          nome: f.nome.trim(),
          email: f.email.trim(),
          whatsapp: soDigitos(f.whatsapp),
          instagram: f.instagram.trim(),
          senha: f.senha,
        });
      }
      return void 0;
    };
    async function pedirCodigo(ev) {
      if (ev) ev.preventDefault();
      if (!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]{2,}$/.test(f.email.trim()))
        return setMsg({ tipo: "erro", texto: "Digite o seu e-mail completo." });
      setOcupado(true);
      setMsg(null);
      try {
        const r = await chamar("POST", "/codigo", { email: f.email.trim() });
        setModo("codigo");
        setCodigo("");
        setMsg({ tipo: "ok", texto: r.mensagem });
      } catch (e) {
        setMsg({ tipo: "erro", texto: e.message });
      } finally {
        setOcupado(false);
      }
      return void 0;
    }
    const campo = (id, rotulo, valor, onInput, extra = {}) =>
      h(
        Fragment,
        null,
        h("label", { class: "rotulo", for: id }, rotulo),
        h("input", { id, class: "campo", value: valor, onInput, ...extra }),
      );
    const tipoSenha = verSenha ? "text" : "password";
    const camposSenhaNova = h(
      Fragment,
      null,
      h(
        "div",
        { class: "duas" },
        h(
          "div",
          null,
          campo("e-senha", "Senha nova", f.senha, mudar("senha"), { type: tipoSenha, autoComplete: "new-password" }),
        ),
        h(
          "div",
          null,
          campo("e-senha2", "Repita a senha", f.senha2, mudar("senha2"), {
            type: tipoSenha,
            autoComplete: "new-password",
          }),
        ),
      ),
      h(
        "p",
        { class: "pequeno" },
        "Pelo menos 8 caracteres.",
        " ",
        h(
          "button",
          { type: "button", class: "link", onClick: () => setVerSenha(!verSenha) },
          verSenha ? "Esconder" : "Mostrar",
          " a senha",
        ),
      ),
    );
    return h(
      "main",
      { class: "entrada" },
      h("div", { class: "pendurado" }, h(Selo, null)),
      h("div", { class: "ao-vivo-entrada" }, h(AvisoDeLive, { live })),
      h(
        "section",
        { class: "cartao-entrada", "aria-labelledby": "titulo-entrada" },
        h("h1", { id: "titulo-entrada" }, "Minha central"),
        h(
          "p",
          { class: "texto" },
          "As peças que você comprou nas lives, o frete, os pagamentos e a entrega, tudo no seu cadastro.",
        ),
        (modo === "entrar" || modo === "primeiro" || modo === "criar") &&
          h(
            "div",
            { class: "modos", role: "tablist", "aria-label": "Como entrar" },
            MODOS.map(([id, nome]) =>
              h(
                "button",
                {
                  key: id,
                  type: "button",
                  role: "tab",
                  "aria-selected": modo === id,
                  class: modo === id ? "ativo" : "",
                  onClick: () => irPara(id),
                },
                nome,
              ),
            ),
          ),
        modo === "entrar" &&
          h(
            "form",
            { onSubmit: submeter, noValidate: true },
            campo("e-id", "E-mail, WhatsApp ou Instagram", f.identificador, mudar("identificador"), {
              autoComplete: "username",
              autoCapitalize: "none",
              spellCheck: false,
            }),
            campo("e-senha-entrar", "Senha", f.senha, mudar("senha"), {
              type: tipoSenha,
              autoComplete: "current-password",
            }),
            h("button", { class: "botao", type: "submit", disabled: ocupado }, ocupado ? "Entrando…" : "Entrar"),
            h(
              "p",
              { class: "pequeno" },
              "Já comprava com a loja e é a sua primeira vez aqui?",
              " ",
              h(
                "button",
                { type: "button", class: "link", onClick: () => irPara("primeiro") },
                "Faça o primeiro acesso",
              ),
            ),
            h(
              "p",
              { class: "pequeno" },
              "Esqueceu a senha?",
              " ",
              metodos && metodos.email
                ? h(
                    "button",
                    { type: "button", class: "link", onClick: () => irPara("codigo-email") },
                    "Entre com um código no e-mail",
                  )
                : "Peça para a loja zerar pelo WhatsApp e faça o primeiro acesso de novo.",
            ),
          ),
        modo === "primeiro" &&
          h(
            "form",
            { onSubmit: submeter, noValidate: true },
            h(
              "p",
              { class: "pequeno" },
              "Para quem já comprava com a loja: o seu cadastro já está aqui. Confirme com o CPF que você passou para a loja (ele é a sua senha de primeiro acesso) e crie a sua senha.",
            ),
            campo("p-id", "E-mail, WhatsApp ou Instagram", f.identificador, mudar("identificador"), {
              autoComplete: "username",
              autoCapitalize: "none",
              spellCheck: false,
            }),
            campo("p-cpf", "Senha de primeiro acesso: o seu CPF", f.cpf, mudar("cpf", mascaraCpf), {
              inputMode: "numeric",
              autoComplete: "off",
            }),
            camposSenhaNova,
            h(
              "button",
              { class: "botao", type: "submit", disabled: ocupado },
              ocupado ? "Criando…" : "Criar minha senha e entrar",
            ),
          ),
        modo === "criar" &&
          h(
            "form",
            { onSubmit: submeter, noValidate: true },
            h(
              "p",
              { class: "pequeno" },
              "Primeira compra com a loja? Crie a sua conta: as peças que você comprar nas lives aparecem aqui.",
            ),
            campo("c-nome", "Nome", f.nome, mudar("nome"), { autoComplete: "name" }),
            campo("c-email", "E-mail", f.email, mudar("email"), {
              type: "email",
              inputMode: "email",
              autoComplete: "email",
              autoCapitalize: "none",
            }),
            h(
              "div",
              { class: "duas" },
              h(
                "div",
                null,
                campo("c-whats", "WhatsApp", f.whatsapp, mudar("whatsapp", mascaraTel), {
                  type: "tel",
                  inputMode: "tel",
                  autoComplete: "tel-national",
                }),
              ),
              h(
                "div",
                null,
                campo("c-insta", "Instagram (opcional)", f.instagram, mudar("instagram"), {
                  autoCapitalize: "none",
                  spellCheck: false,
                  placeholder: "@seuperfil",
                }),
              ),
            ),
            camposSenhaNova,
            h("button", { class: "botao", type: "submit", disabled: ocupado }, ocupado ? "Criando…" : "Criar conta"),
          ),
        modo === "codigo-email" &&
          h(
            "form",
            { onSubmit: pedirCodigo, noValidate: true },
            campo("email", "Seu e-mail (o mesmo do cadastro)", f.email, mudar("email"), {
              type: "email",
              inputMode: "email",
              autoComplete: "email",
              autoCapitalize: "none",
            }),
            h(
              "button",
              { class: "botao", type: "submit", disabled: ocupado },
              ocupado ? "Enviando…" : "Receber código",
            ),
            h(
              "p",
              { class: "pequeno" },
              h(
                "button",
                { type: "button", class: "link", onClick: () => irPara("entrar") },
                "Voltar para entrar com senha",
              ),
            ),
          ),
        modo === "codigo" &&
          h(
            "form",
            {
              onSubmit: (e) => {
                e.preventDefault();
                enviar("/entrar", { email: f.email.trim(), codigo: soDigitos(codigo) });
              },
              noValidate: true,
            },
            h("label", { class: "rotulo", for: "codigo" }, "Código de 6 números que chegou em ", f.email.trim()),
            h("input", {
              id: "codigo",
              class: "campo codigo-input",
              inputMode: "numeric",
              autoComplete: "one-time-code",
              maxLength: 6,
              ref: campoCodigo,
              value: codigo,
              onInput: (e) => {
                const v = soDigitos(e.currentTarget.value).slice(0, 6);
                setCodigo(v);
                if (v.length === 6 && !ocupado) enviar("/entrar", { email: f.email.trim(), codigo: v });
              },
            }),
            h("button", { class: "botao", type: "submit", disabled: ocupado }, ocupado ? "Entrando…" : "Entrar"),
            h(
              "p",
              { class: "pequeno" },
              h(
                "button",
                { type: "button", class: "link", onClick: () => pedirCodigo(), disabled: ocupado },
                "Mandar outro código",
              ),
              "  ou  ",
              h("button", { type: "button", class: "link", onClick: () => irPara("entrar") }, "voltar"),
            ),
          ),
        msg &&
          h(
            "p",
            { class: \`aviso \${msg.tipo}\`, role: msg.tipo === "erro" ? "alert" : "status" },
            msg.texto,
            msg.codigo === "ja_cadastrada" || msg.codigo === "sem_senha"
              ? h(
                  Fragment,
                  null,
                  " ",
                  h(
                    "button",
                    { type: "button", class: "link", onClick: () => irPara("primeiro") },
                    "Ir para o primeiro acesso",
                  ),
                )
              : null,
          ),
        metodos &&
          metodos.google &&
          (modo === "entrar" || modo === "criar") &&
          h(
            Fragment,
            null,
            h("p", { class: "ou" }, "ou"),
            h(
              "a",
              { class: "google", href: "/api/cliente/google" },
              h(Icone.google, null),
              modo === "criar" ? "Criar conta com o Google" : "Entrar com o Google",
            ),
          ),
      ),
      h("p", { class: "rodape-entrada" }, "A sua senha fica só com você: a loja não consegue ver."),
      h("svg", { class: "coracao", viewBox: "-13 -17 26 24", "aria-hidden": "true" }, h("path", { d: CORACAO })),
    );
  }
  function situacao(f, agora) {
    const p = f.pagamento;
    switch (f.status) {
      case "criado":
        return { txt: "Falta escolher o frete", cor: "", acao: "Escolher o frete" };
      case "aguardando_pagamento":
        return p && p.status === "pending" && p.expiraEm && p.expiraEm < agora
          ? { txt: "O pagamento venceu", cor: "", acao: "Gerar o pagamento de novo" }
          : { txt: "Esperando o pagamento", cor: "rosa", acao: "Pagar agora" };
      case "pago":
        return { txt: "Pago, a loja está preparando o envio", cor: "verde" };
      case "etiqueta":
        return { txt: "Etiqueta pronta, logo vai para a transportadora", cor: "verde" };
      case "postado":
        return { txt: "A caminho", cor: "verde" };
      case "entregue":
        return { txt: "Entregue", cor: "neutro" };
      case "cancelado":
        return { txt: "Cancelado", cor: "neutro" };
      default:
        return { txt: f.status, cor: "neutro" };
    }
  }
  var ABERTOS = ["criado", "aguardando_pagamento"];
  var A_CAMINHO = ["pago", "etiqueta", "postado"];
  var PASSOS = [
    ["pago", "Pago"],
    ["etiqueta", "Etiqueta"],
    ["postado", "Postado"],
    ["entregue", "Entregue"],
  ];
  function Trilha({ status }) {
    const i = PASSOS.findIndex(([s]) => s === status);
    return h(
      "ol",
      { class: "trilha", "aria-label": "Andamento do envio" },
      PASSOS.map(([s, nome], n) =>
        h(
          "li",
          {
            key: s,
            class: n < i || status === "entregue" ? "feito" : n === i ? "agora" : "",
            "aria-current": n === i ? "step" : void 0,
          },
          nome,
        ),
      ),
    );
  }
  function Etiqueta({ p, marcada, aoMarcar, fixa }) {
    const sub = [p.codigo && \`cód. \${p.codigo}\`, p.noFrete && "já está num link de frete"].filter(Boolean).join(", ");
    if (fixa || p.brinde) {
      return h(
        "li",
        null,
        h(
          "div",
          { class: \`etiqueta fixa \${p.brinde ? "brinde" : ""}\` },
          h(
            "span",
            { class: "nome" },
            p.nome,
            h("small", null, p.brinde ? "Brinde da loja: desconta no seu pagamento" : sub),
          ),
          h("span", { class: "preco" }, p.brinde ? \`− \${brl(-p.valorCentavos)}\` : brl(p.valorCentavos)),
        ),
      );
    }
    return h(
      "li",
      null,
      h(
        "label",
        { class: \`etiqueta \${marcada ? "marcada" : ""}\` },
        h("input", { type: "checkbox", checked: marcada, onChange: () => aoMarcar(p.id) }),
        h("span", { class: "marcador" }, h(Icone.check, null)),
        h("span", { class: "nome" }, p.nome, sub && h("small", null, sub)),
        h("span", { class: "preco" }, brl(p.valorCentavos)),
      ),
    );
  }
  function descontoDosBrindes(brindes, soma) {
    let total = 0;
    for (const b of [...brindes].sort((a, c) => a.data.localeCompare(c.data))) {
      const c = -b.valorCentavos;
      if (c > 0 && total + c <= soma) total += c;
    }
    return total;
  }
  function FreteAberto({ f, agora }) {
    const s = situacao(f, agora);
    const link = linkSeguro(f.link);
    const total = f.servico ? f.pecasCentavos + f.servico.precoCentavos : f.pecasCentavos;
    return h(
      "article",
      { class: "cartao destaque" },
      h("span", { class: \`selo-status \${s.cor}\` }, s.txt),
      h("h3", null, "Minha cotação"),
      h(
        "p",
        { class: "meta" },
        plural(f.pecas.length, "peça", "peças"),
        f.servico
          ? \`, frete \${f.servico.empresa} \${f.servico.nome} (\${brl(f.servico.precoCentavos)}, até \${plural(f.servico.prazoDias, "dia útil", "dias úteis")})\`
          : ", frete ainda não escolhido",
        f.descontoCentavos ? \`, brinde de \${brl(f.descontoCentavos)} descontado\` : "",
      ),
      h("p", { class: "valor" }, f.servico ? \`\${brl(total)} no total\` : \`\${brl(f.pecasCentavos)} em peças + o frete\`),
      link && h("a", { class: "botao", href: link }, s.acao || "Abrir"),
    );
  }
  function Sacolinha({ dados, recarregar, irPara }) {
    const agora = Date.now();
    const aPagar = dados.pecas.filter((p) => !p.pago && !p.brinde && p.valorCentavos > 0);
    const brindes = dados.pecas.filter((p) => p.brinde && !p.brindeUsado);
    const abertos = dados.fretes.filter((f) => ABERTOS.includes(f.status));
    const [marcadas, setMarcadas] = useState(() => new Set(aPagar.map((p) => p.id)));
    const [ocupado, setOcupado] = useState(false);
    const [erro, setErro] = useState(null);
    const porLive = useMemo(() => {
      const grupos = /* @__PURE__ */ new Map();
      for (const p of aPagar) {
        if (!grupos.has(p.data)) grupos.set(p.data, []);
        grupos.get(p.data).push(p);
      }
      return [...grupos.entries()];
    }, [dados]);
    const escolhidas = aPagar.filter((p) => marcadas.has(p.id));
    const soma = escolhidas.reduce((t, p) => t + p.valorCentavos, 0);
    const desconto = descontoDosBrindes(brindes, soma);
    const alternar = (id) =>
      setMarcadas((m) => {
        const n = new Set(m);
        if (n.has(id)) n.delete(id);
        else n.add(id);
        return n;
      });
    async function pedirFrete() {
      setOcupado(true);
      setErro(null);
      try {
        const r = await chamar("POST", "/frete", { vendaIds: escolhidas.map((p) => p.id) });
        const destino = linkSeguro(r.link);
        if (destino) location.assign(destino);
        else recarregar();
      } catch (e) {
        setErro({ texto: e.message, link: e.extra && linkSeguro(e.extra.link) });
        setOcupado(false);
      }
    }
    const nome = dados.cliente.primeiroNome;
    return h(
      Fragment,
      null,
      h("h1", { class: "ola" }, nome ? \`Oi, \${nome}\` : "Oi"),
      h(
        "p",
        { class: "lead" },
        aPagar.length
          ? h(
              Fragment,
              null,
              h("strong", null, plural(aPagar.length, "peça esperando", "peças esperando")),
              " o seu frete, somando ",
              h("strong", null, brl(aPagar.reduce((t, p) => t + p.valorCentavos, 0))),
              ".",
            )
          : "Sua sacolinha está vazia por enquanto.",
      ),
      abertos.map((f) => h(FreteAberto, { key: f.id, f, agora })),
      aPagar.length > 0 &&
        h(
          "section",
          { "aria-labelledby": "t-sacolinha" },
          h("h2", { class: "secao", id: "t-sacolinha" }, "Sua sacolinha"),
          h(
            "p",
            { class: "texto" },
            "Vai tudo no mesmo pacote. Toque numa etiqueta para tirar a peça deste envio. O frete você escolhe na próxima tela, pelo CEP, e paga junto com as peças: Pix, cartão de crédito ou débito.",
          ),
          porLive.map(([data, pecas]) =>
            h(
              "div",
              { key: data },
              h("p", { class: "live" }, "Live de ", dia(data)),
              h(
                "ul",
                { class: "etiquetas" },
                pecas.map((p) => h(Etiqueta, { key: p.id, p, marcada: marcadas.has(p.id), aoMarcar: alternar })),
              ),
            ),
          ),
          brindes.length > 0 &&
            h(
              Fragment,
              null,
              h("p", { class: "live" }, "Brindes"),
              h(
                "ul",
                { class: "etiquetas" },
                brindes.map((p) => h(Etiqueta, { key: p.id, p })),
              ),
            ),
          h(
            "div",
            { class: "conta", "aria-live": "polite" },
            h(
              "div",
              { class: "linha" },
              h("span", null, plural(escolhidas.length, "peça escolhida", "peças escolhidas")),
              h("span", null, brl(soma)),
            ),
            desconto > 0 &&
              h("div", { class: "linha verde" }, h("span", null, "Brinde"), h("span", null, "− ", brl(desconto))),
          ),
          dados.loja.podePedirFrete
            ? h(
                "div",
                { class: "fechamento" },
                h(
                  "p",
                  { class: "a-pagar", "aria-live": "polite" },
                  h("span", null, plural(escolhidas.length, "peça a pagar", "peças a pagar")),
                  h("strong", null, brl(soma - desconto)),
                ),
                h(
                  "button",
                  { class: "botao", type: "button", disabled: ocupado || !escolhidas.length, onClick: pedirFrete },
                  ocupado ? "Preparando…" : escolhidas.length ? "Solicitar meu frete" : "Escolha uma peça",
                ),
              )
            : h("p", { class: "aviso atencao" }, "Por enquanto a loja manda o link do frete pelo WhatsApp."),
          erro &&
            h(
              "div",
              { class: "aviso erro", role: "alert" },
              erro.texto,
              erro.link && h("a", { class: "botao", href: erro.link }, "Continuar no pagamento aberto"),
            ),
        ),
      !aPagar.length &&
        !abertos.length &&
        h(
          "div",
          { class: "vazio" },
          h("strong", null, "Nada esperando pagamento"),
          "Quando você comprar numa live, as peças aparecem aqui e você pede o frete por esta página.",
          dados.fretes.some((f) => A_CAMINHO.includes(f.status)) &&
            h(
              "p",
              null,
              h(
                "button",
                { class: "link", type: "button", onClick: () => irPara("envios") },
                "Ver o que está a caminho",
              ),
            ),
        ),
    );
  }
  function CartaoEnvio({ f, agora }) {
    const s = situacao(f, agora);
    const r = f.rastreio;
    const urlRastreio = r && linkSeguro(r.url);
    return h(
      "article",
      { class: "cartao" },
      h("span", { class: \`selo-status \${s.cor}\` }, s.txt),
      h("h3", null, f.servico ? \`\${f.servico.empresa} \${f.servico.nome}\` : "Envio"),
      h(
        "p",
        { class: "meta" },
        plural(f.pecas.length, "peça", "peças"),
        f.cidade ? \` para \${f.cidade}/\${f.uf}\` : "",
        ", pedido em ",
        dataMs(f.criadoEm),
        f.status === "entregue" && r && r.entregueEm ? \`, entregue em \${dataMs(r.entregueEm)}\` : "",
      ),
      f.status !== "entregue" && h(Trilha, { status: f.status }),
      r &&
        r.codigo &&
        h(
          "div",
          { class: "rastreio" },
          h("span", null, "Rastreio ", h("code", null, r.codigo)),
          urlRastreio && h("a", { href: urlRastreio, target: "_blank", rel: "noopener noreferrer" }, "Acompanhar"),
        ),
      f.pecas.length > 0 &&
        h(
          "details",
          { class: "historico" },
          h("summary", null, "O que vai na caixa"),
          h(
            "ul",
            { class: "lista-simples" },
            f.pecas.map((p, i) => h("li", { key: i }, h("span", null, p.nome), h("span", null, brl(p.valorCentavos)))),
          ),
        ),
    );
  }
  function Envios({ dados }) {
    const agora = Date.now();
    const caminho = dados.fretes.filter((f) => A_CAMINHO.includes(f.status));
    const entregues = dados.fretes.filter((f) => f.status === "entregue");
    return h(
      Fragment,
      null,
      h("h1", { class: "ola" }, "Meus envios"),
      h(
        "p",
        { class: "lead" },
        caminho.length ? \`\${plural(caminho.length, "pacote", "pacotes")} a caminho.\` : "Nenhum pacote a caminho agora.",
      ),
      caminho.length > 0 && h("h2", { class: "secao" }, "Meus rastreamentos"),
      caminho.map((f) => h(CartaoEnvio, { key: f.id, f, agora })),
      entregues.length > 0 &&
        h(
          Fragment,
          null,
          h("h2", { class: "secao" }, "Histórico de envios"),
          entregues.map((f) => h(CartaoEnvio, { key: f.id, f, agora })),
        ),
      !caminho.length &&
        !entregues.length &&
        h(
          "div",
          { class: "vazio" },
          h("strong", null, "Nenhum envio ainda"),
          "Depois que você paga o frete, o pacote aparece aqui com o código de rastreio.",
        ),
    );
  }
  function Pagamentos({ dados }) {
    const agora = Date.now();
    const comPagamento = dados.fretes.filter((f) => f.pagamento && f.status !== "cancelado");
    const pagas = dados.pecas.filter((p) => p.pago && !p.brinde);
    const pagos = comPagamento.filter((f) => !ABERTOS.includes(f.status));
    const totalPago = pagos.reduce((t, f) => t + (f.pagamento.valorCentavos || 0), 0);
    return h(
      Fragment,
      null,
      h("h1", { class: "ola" }, "Meus pagamentos"),
      h(
        "p",
        { class: "lead" },
        pagos.length
          ? \`Você já pagou \${brl(totalPago)} por aqui, em \${plural(pagos.length, "pagamento", "pagamentos")}.\`
          : "Os pagamentos feitos pela central aparecem aqui.",
      ),
      comPagamento.map((f) => {
        const s = situacao(f, agora);
        const aberto = ABERTOS.includes(f.status);
        const link = linkSeguro(f.link);
        return h(
          "article",
          { class: \`cartao \${aberto ? "destaque" : ""}\`, key: f.id },
          h(
            "span",
            { class: \`selo-status \${aberto ? s.cor : "verde"}\` },
            aberto ? s.txt : \`Pago em \${dataMs(f.pagamento.pagoEm || f.atualizadoEm)}\`,
          ),
          h("h3", null, brl(f.pagamento.valorCentavos)),
          h(
            "p",
            { class: "meta" },
            f.pecas.length ? \`\${plural(f.pecas.length, "peça", "peças")} (\${brl(f.pecasCentavos)})\` : "Só o frete",
            f.servico ? \` + frete \${f.servico.empresa} \${f.servico.nome} (\${brl(f.servico.precoCentavos)})\` : "",
            f.descontoCentavos ? \`, com brinde de \${brl(f.descontoCentavos)}\` : "",
          ),
          aberto && link && h("a", { class: "botao", href: link }, s.acao),
        );
      }),
      !comPagamento.length &&
        h(
          "div",
          { class: "vazio" },
          h("strong", null, "Nenhum pagamento ainda"),
          "Quando você pedir o frete e pagar, o recibo fica guardado aqui.",
        ),
      pagas.length > 0 &&
        h(
          "details",
          { class: "historico" },
          h("summary", null, "Peças já pagas (", pagas.length, ")"),
          h(
            "ul",
            { class: "lista-simples" },
            pagas.map((p) =>
              h(
                "li",
                { key: p.id },
                h("span", null, p.nome, " ", h("small", { class: "pequeno" }, "live de ", dia(p.data))),
                h("span", null, brl(p.valorCentavos)),
              ),
            ),
          ),
        ),
    );
  }
  function Perfil({ dados, aoSalvar, aoSair }) {
    const c = dados.cliente;
    const [f, setF] = useState(() => ({
      whatsapp: mascaraTel(c.whatsapp),
      cpf: "",
      cep: mascaraCep(c.endereco.cep),
      rua: c.endereco.rua,
      numero: c.endereco.numero,
      complemento: c.endereco.complemento,
      bairro: c.endereco.bairro,
      cidade: c.endereco.cidade,
      uf: c.endereco.uf,
    }));
    const [msg, setMsg] = useState(null);
    const [ocupado, setOcupado] = useState(false);
    const mudar = (campo, mascara) => (e) => {
      const v = mascara ? mascara(e.currentTarget.value) : e.currentTarget.value;
      setF((x) => ({ ...x, [campo]: v }));
      setMsg(null);
    };
    async function buscarCep(valor) {
      const d = soDigitos(valor);
      if (d.length !== 8) return;
      try {
        const r = await chamar("GET", \`/cep/\${d}\`);
        if (r.endereco)
          setF((x) => ({
            ...x,
            rua: r.endereco.rua || x.rua,
            bairro: r.endereco.bairro || x.bairro,
            cidade: r.endereco.cidade,
            uf: r.endereco.uf,
          }));
      } catch (e) {
        setMsg({ tipo: "erro", texto: e.message });
      }
    }
    async function salvar(ev) {
      ev.preventDefault();
      setOcupado(true);
      setMsg(null);
      try {
        await chamar("POST", "/perfil", {
          whatsapp: soDigitos(f.whatsapp),
          cpf: soDigitos(f.cpf),
          endereco: {
            cep: soDigitos(f.cep),
            rua: f.rua,
            numero: f.numero,
            complemento: f.complemento,
            bairro: f.bairro,
            cidade: f.cidade,
            uf: f.uf,
          },
        });
        setMsg({ tipo: "ok", texto: "Dados salvos. Eles já vêm preenchidos no próximo frete." });
        setF((x) => ({ ...x, cpf: "" }));
        aoSalvar();
      } catch (e) {
        setMsg({ tipo: "erro", texto: e.message });
      } finally {
        setOcupado(false);
      }
    }
    const whats = whatsDaLoja(dados.loja.whatsapp);
    return h(
      Fragment,
      null,
      h("h1", { class: "ola" }, "Meu perfil"),
      h("p", { class: "lead" }, c.nome, ". Seus dados de entrega preenchem sozinhos a página do frete."),
      h(
        "form",
        { onSubmit: salvar, noValidate: true },
        h("label", { class: "rotulo", for: "p-email" }, "E-mail de entrada"),
        h("input", { id: "p-email", class: "campo", value: c.email, readOnly: true }),
        h("p", { class: "pequeno" }, "Para trocar o e-mail, fale com a loja."),
        h(
          "div",
          { class: "duas" },
          h(
            "div",
            null,
            h("label", { class: "rotulo", for: "p-whats" }, "WhatsApp"),
            h("input", {
              id: "p-whats",
              class: "campo",
              type: "tel",
              inputMode: "tel",
              autoComplete: "tel-national",
              value: f.whatsapp,
              onInput: mudar("whatsapp", mascaraTel),
            }),
          ),
          h(
            "div",
            null,
            h("label", { class: "rotulo", for: "p-cpf" }, c.temCpf ? \`CPF (\${c.cpf})\` : "CPF"),
            h("input", {
              id: "p-cpf",
              class: "campo",
              inputMode: "numeric",
              autoComplete: "off",
              placeholder: c.temCpf ? "Só se quiser trocar" : "000.000.000-00",
              value: f.cpf,
              onInput: mudar("cpf", mascaraCpf),
            }),
          ),
        ),
        h("h2", { class: "secao" }, "Endereço de entrega"),
        h(
          "div",
          { class: "duas" },
          h(
            "div",
            null,
            h("label", { class: "rotulo", for: "p-cep" }, "CEP"),
            h("input", {
              id: "p-cep",
              class: "campo",
              inputMode: "numeric",
              autoComplete: "postal-code",
              value: f.cep,
              onInput: (e) => {
                const v = mascaraCep(e.currentTarget.value);
                setF((x) => ({ ...x, cep: v }));
                if (soDigitos(v).length === 8) buscarCep(v);
              },
            }),
          ),
          h(
            "div",
            null,
            h("label", { class: "rotulo", for: "p-num" }, "Número"),
            h("input", {
              id: "p-num",
              class: "campo",
              autoComplete: "address-line2",
              value: f.numero,
              onInput: mudar("numero"),
            }),
          ),
        ),
        h("label", { class: "rotulo", for: "p-rua" }, "Rua"),
        h("input", { id: "p-rua", class: "campo", autoComplete: "address-line1", value: f.rua, onInput: mudar("rua") }),
        h("label", { class: "rotulo", for: "p-comp" }, "Complemento"),
        h("input", {
          id: "p-comp",
          class: "campo",
          placeholder: "Apto, bloco, referência",
          value: f.complemento,
          onInput: mudar("complemento"),
        }),
        h(
          "div",
          { class: "tres" },
          h(
            "div",
            null,
            h("label", { class: "rotulo", for: "p-bairro" }, "Bairro"),
            h("input", { id: "p-bairro", class: "campo", value: f.bairro, onInput: mudar("bairro") }),
          ),
          h(
            "div",
            null,
            h("label", { class: "rotulo", for: "p-cidade" }, "Cidade"),
            h("input", { id: "p-cidade", class: "campo", value: f.cidade, onInput: mudar("cidade") }),
          ),
          h(
            "div",
            null,
            h("label", { class: "rotulo", for: "p-uf" }, "UF"),
            h("input", {
              id: "p-uf",
              class: "campo",
              maxLength: 2,
              value: f.uf,
              onInput: (e) => setF((x) => ({ ...x, uf: e.currentTarget.value.toUpperCase().replace(/[^A-Z]/g, "") })),
            }),
          ),
        ),
        h("button", { class: "botao", type: "submit", disabled: ocupado }, ocupado ? "Salvando…" : "Salvar dados"),
        msg && h("p", { class: \`aviso \${msg.tipo}\`, role: msg.tipo === "erro" ? "alert" : "status" }, msg.texto),
      ),
      h(TrocarSenha, null),
      h("h2", { class: "secao" }, "Precisa de ajuda?"),
      h("p", { class: "texto" }, "Dúvida sobre uma peça, troca ou envio: fale direto com a loja."),
      whats &&
        h(
          "a",
          { class: "botao secundario", href: whats, target: "_blank", rel: "noopener noreferrer" },
          "Falar com a loja no WhatsApp",
        ),
      h("button", { class: "botao secundario", type: "button", onClick: aoSair }, "Sair da central"),
    );
  }
  function TrocarSenha() {
    const [f, setF] = useState({ atual: "", nova: "", nova2: "" });
    const [msg, setMsg] = useState(null);
    const [ocupado, setOcupado] = useState(false);
    const mudar = (c) => (e) => setF({ ...f, [c]: e.currentTarget.value });
    async function salvar(ev) {
      ev.preventDefault();
      if (f.nova.length < 8)
        return setMsg({ tipo: "erro", texto: "A senha nova precisa ter pelo menos 8 caracteres." });
      if (f.nova !== f.nova2) return setMsg({ tipo: "erro", texto: "As duas senhas novas não estão iguais." });
      setOcupado(true);
      try {
        await chamar("POST", "/senha", { atual: f.atual, nova: f.nova });
        setF({ atual: "", nova: "", nova2: "" });
        setMsg({ tipo: "ok", texto: "Senha trocada. Nos outros aparelhos, entre de novo com a senha nova." });
      } catch (e) {
        setMsg({ tipo: "erro", texto: e.message });
      }
      setOcupado(false);
      return void 0;
    }
    return h(
      "form",
      { onSubmit: salvar, noValidate: true },
      h("h2", { class: "secao" }, "Senha"),
      h(
        "label",
        { class: "rotulo", for: "s-atual" },
        "Senha atual (em branco se você entrou com Google ou código e ainda não tem senha)",
      ),
      h("input", {
        id: "s-atual",
        class: "campo",
        type: "password",
        autoComplete: "current-password",
        value: f.atual,
        onInput: mudar("atual"),
      }),
      h(
        "div",
        { class: "duas" },
        h(
          "div",
          null,
          h("label", { class: "rotulo", for: "s-nova" }, "Senha nova"),
          h("input", {
            id: "s-nova",
            class: "campo",
            type: "password",
            autoComplete: "new-password",
            value: f.nova,
            onInput: mudar("nova"),
          }),
        ),
        h(
          "div",
          null,
          h("label", { class: "rotulo", for: "s-nova2" }, "Repita"),
          h("input", {
            id: "s-nova2",
            class: "campo",
            type: "password",
            autoComplete: "new-password",
            value: f.nova2,
            onInput: mudar("nova2"),
          }),
        ),
      ),
      h(
        "button",
        { class: "botao secundario", type: "submit", disabled: ocupado },
        ocupado ? "Salvando…" : "Trocar a senha",
      ),
      msg && h("p", { class: \`aviso \${msg.tipo}\`, role: msg.tipo === "erro" ? "alert" : "status" }, msg.texto),
    );
  }
  var ABAS = [
    ["sacolinha", "Sacolinha", Icone.sacola],
    ["envios", "Envios", Icone.caixa],
    ["pagamentos", "Pagamentos", Icone.recibo],
    ["perfil", "Perfil", Icone.pessoa],
  ];
  var abaDoEndereco = () => {
    const a = location.hash.replace("#", "");
    return ABAS.some(([id]) => id === a) ? a : "sacolinha";
  };
  function Central({ dados, recarregar, sair, live }) {
    const [aba, setAba] = useState(abaDoEndereco);
    useEffect(() => {
      const ouvir = () => setAba(abaDoEndereco());
      window.addEventListener("hashchange", ouvir);
      return () => window.removeEventListener("hashchange", ouvir);
    }, []);
    const irPara = (id) => {
      if (location.hash !== \`#\${id}\`) location.hash = id;
      setAba(id);
      window.scrollTo(0, 0);
    };
    const temAberto =
      dados.fretes.some((f) => ABERTOS.includes(f.status)) ||
      dados.pecas.some((p) => !p.pago && !p.brinde && p.valorCentavos > 0);
    const temCaminho = dados.fretes.some((f) => A_CAMINHO.includes(f.status));
    return h(
      "div",
      { class: "moldura" },
      h(
        "header",
        { class: "topo" },
        h("p", { class: "marca" }, h(FlorPequena, null), "Delas para Elas"),
        h("span", { class: "quem" }, "Minha central"),
      ),
      h(
        "nav",
        { class: "abas", "aria-label": "Seções da central" },
        ABAS.map(([id, nome, icone]) =>
          h(
            "button",
            { key: id, type: "button", "aria-current": aba === id ? "page" : void 0, onClick: () => irPara(id) },
            h(
              "span",
              { class: (id === "sacolinha" && temAberto) || (id === "envios" && temCaminho) ? "bolinha" : "" },
              icone(),
            ),
            nome,
          ),
        ),
      ),
      h(
        "main",
        { class: "conteudo" },
        h(AvisoDeLive, { live }),
        aba === "sacolinha" && h(Sacolinha, { dados, recarregar, irPara }),
        aba === "envios" && h(Envios, { dados }),
        aba === "pagamentos" && h(Pagamentos, { dados }),
        aba === "perfil" && h(Perfil, { dados, aoSalvar: recarregar, aoSair: sair }),
      ),
    );
  }
  function Raiz() {
    const [estado, setEstado] = useState({ tela: "abrindo" });
    const live = useLive();
    const [erroDaVolta] = useState(() => {
      const p = new URLSearchParams(location.search).get("erro");
      if (p) history.replaceState(null, "", location.pathname + location.hash);
      return p ? ERROS_DA_VOLTA[p] || "Não deu para entrar. Tente de novo." : "";
    });
    async function carregar() {
      try {
        const dados = await chamar("GET", "/painel");
        setEstado({ tela: "central", dados });
      } catch (e) {
        if (e.http === 401) setEstado({ tela: "entrada" });
        else setEstado({ tela: "falha", msg: e.message });
      }
    }
    useEffect(() => {
      carregar();
    }, []);
    async function sair() {
      await chamar("POST", "/sair", {}).catch(() => {});
      history.replaceState(null, "", location.pathname);
      setEstado({ tela: "entrada" });
    }
    if (estado.tela === "abrindo") return h("p", { class: "abrindo" }, "Abrindo a sua central…");
    if (estado.tela === "entrada") return h(Entrada, { aoEntrar: carregar, erroInicial: erroDaVolta, live });
    if (estado.tela === "falha")
      return h(
        "main",
        { class: "entrada" },
        h("p", { class: "aviso erro", role: "alert" }, estado.msg),
        h("button", { class: "botao", type: "button", onClick: carregar }, "Tentar de novo"),
      );
    return h(Central, { dados: estado.dados, recarregar: carregar, sair, live });
  }
  createRoot(document.getElementById("central")).render(h(Raiz, null));
})();
`,
  },
};
