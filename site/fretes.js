/* fretes.js — a tela de Fretes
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

  // app/estilos.js
  var t = {
    bg: "#FBF8F1",
    surface: "#FFFEFB",
    ink: "#452E10",
    inkSoft: "#7B6448",
    inkFaint: "#A8977F",
    line: "#E9DFCC",
    rose: "#946A24",
    roseSoft: "#F5EAD5",
    gold: "#BF8635",
    red: "#A2402E",
    redSoft: "#F8E6E1",
    green: "#4C6B3C",
    greenSoft: "#E8EFE0",
    amber: "#8A5A12",
    amberSoft: "#F7EBD3",
  };
  var sans = '"DM Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
  var display = '"Cormorant Garamond", Garamond, Georgia, serif';
  function carregarFontes() {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href =
      "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600&family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,700&display=swap";
    document.head.appendChild(link);
  }
  var S = {
    screen: { minHeight: "100vh", background: t.bg, fontFamily: sans, color: t.ink },
    frame: { maxWidth: 480, margin: "0 auto", minHeight: "100vh", background: t.bg, position: "relative" },
    // O cabeçalho com as abas fica preso no topo: dá para trocar de área sem rolar a lista até em cima.
    header: { position: "sticky", top: 0, zIndex: 20, background: t.bg, padding: "16px 20px 0" },
    brandRow: { display: "flex", justifyContent: "space-between", alignItems: "center" },
    // título da seção no computador (lá o cabeçalho com abas dá lugar ao menu da esquerda)
    tituloPagina: {
      fontFamily: display,
      fontWeight: 600,
      fontSize: 38,
      lineHeight: 1.1,
      color: t.ink,
      margin: "0 20px 4px",
    },
    brand: {
      fontFamily: display,
      fontWeight: 600,
      fontSize: 17,
      letterSpacing: "0.2em",
      textTransform: "uppercase",
      color: t.ink,
    },
    linkBtn: { background: "none", border: "none", color: t.inkSoft, fontSize: 14, padding: 6 },
    tabs: {
      display: "flex",
      gap: 20,
      marginTop: 14,
      borderBottom: `1px solid ${t.line}`,
      overflowX: "auto",
      scrollbarWidth: "none",
      whiteSpace: "nowrap",
    },
    tab: {
      background: "none",
      border: "none",
      padding: "8px 0 10px",
      fontSize: 15,
      color: t.inkSoft,
      borderBottom: "2px solid transparent",
      marginBottom: -1,
    },
    tabOn: { color: t.ink, borderBottomColor: t.rose, fontWeight: 500 },
    brindeTag: {
      fontSize: 11,
      fontWeight: 600,
      letterSpacing: 0.4,
      textTransform: "uppercase",
      color: t.green,
      background: t.greenSoft,
      borderRadius: 6,
      padding: "2px 6px",
      flexShrink: 0,
    },
    dateRow: { display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 12px 0" },
    arrow: { background: "none", border: "none", fontSize: 26, color: t.inkSoft, width: 44, height: 44, lineHeight: 1 },
    dateTxt: {
      fontSize: 14,
      color: t.inkSoft,
      background: "none",
      border: "none",
      padding: 4,
      textDecoration: "underline",
      textDecorationColor: t.line,
      textUnderlineOffset: 4,
    },
    todayBtn: { background: "none", border: "none", color: t.rose, fontSize: 13, padding: "2px 0" },
    mesRow: { display: "flex", alignItems: "center", justifyContent: "space-between", padding: "16px 12px 4px" },
    mesNome: { fontFamily: display, fontWeight: 600, fontSize: 23, color: t.ink },
    mesSub: { fontSize: 13, color: t.inkSoft, marginTop: 2 },
    calGrid: {
      display: "grid",
      gridTemplateColumns: "repeat(7, 1fr)",
      gap: 4,
      padding: "10px 14px 4px",
    },
    calSemana: { fontSize: 11, color: t.inkFaint, textAlign: "center", paddingBottom: 4 },
    calDia: {
      position: "relative",
      aspectRatio: "1 / 1",
      width: "100%",
      background: "none",
      border: "1px solid transparent",
      borderRadius: 10,
      fontSize: 15,
      color: t.inkSoft,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: 0,
    },
    calDiaLive: { background: t.surface, borderColor: t.line, color: t.ink, fontWeight: 500 },
    calDiaHoje: { borderColor: t.inkFaint },
    calDiaSel: { background: t.rose, borderColor: t.rose, color: "#fff", fontWeight: 500 },
    calDiaFuturo: { color: "#D9CDD4" },
    calPonto: {
      position: "absolute",
      bottom: 6,
      left: "50%",
      transform: "translateX(-50%)",
      width: 4,
      height: 4,
      borderRadius: 4,
    },
    calDetalhe: { padding: "18px 20px 0", borderTop: `1px solid ${t.line}`, marginTop: 14 },
    calDataSel: { fontSize: 14, color: t.inkSoft },
    resumo: { padding: "10px 20px 20px", borderBottom: `1px solid ${t.line}` },
    totalNum: {
      fontFamily: display,
      fontWeight: 600,
      fontSize: 48,
      lineHeight: 1.05,
      letterSpacing: "-0.5px",
      color: t.ink,
    },
    metaRow: { display: "flex", gap: 18, marginTop: 10, flexWrap: "wrap" },
    pendBar: {
      marginTop: 14,
      background: t.amberSoft,
      color: t.amber,
      padding: "9px 12px",
      borderRadius: 8,
      fontSize: 14,
    },
    list: { padding: "16px 20px 0" },
    empty: { padding: "48px 8px", textAlign: "center" },
    emptyTitle: { fontFamily: display, fontWeight: 600, fontSize: 22, color: t.ink, margin: "0 0 8px" },
    emptyTxt: { fontSize: 15, color: t.inkSoft, margin: 0, lineHeight: 1.5 },
    card: {
      background: t.surface,
      borderRadius: 12,
      border: `1px solid ${t.line}`,
      marginBottom: 12,
      overflow: "hidden",
    },
    cardHead: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "flex-start",
      gap: 12,
      padding: "14px 14px 10px",
    },
    cliNome: {
      fontSize: 16,
      fontWeight: 500,
      color: t.ink,
      overflow: "hidden",
      textOverflow: "ellipsis",
      whiteSpace: "nowrap",
    },
    cliSub: { fontSize: 13, color: t.inkSoft, marginTop: 2 },
    cliTotal: { fontFamily: display, fontWeight: 600, fontSize: 22, color: t.ink },
    badgeNova: {
      display: "inline-block",
      marginTop: 4,
      background: t.roseSoft,
      color: t.rose,
      fontSize: 12,
      padding: "2px 8px",
      borderRadius: 20,
    },
    badgeAntiga: {
      display: "inline-block",
      marginTop: 4,
      background: "#F1ECE2",
      color: t.inkSoft,
      fontSize: 12,
      padding: "2px 8px",
      borderRadius: 20,
    },
    row: { display: "flex", alignItems: "center", gap: 8, padding: "10px 14px", borderTop: `1px solid ${t.line}` },
    rowMain: {
      flex: 1,
      minWidth: 0,
      display: "flex",
      alignItems: "baseline",
      gap: 8,
      background: "none",
      border: "none",
      padding: 0,
      textAlign: "left",
    },
    codigo: { fontSize: 13, color: t.inkFaint, minWidth: 22 },
    peca: { fontSize: 15, color: t.ink, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" },
    rowValor: { fontSize: 15, color: t.ink, flexShrink: 0 },
    chipPago: {
      background: t.greenSoft,
      color: t.green,
      border: "none",
      fontSize: 12,
      padding: "4px 9px",
      borderRadius: 20,
      flexShrink: 0,
    },
    chipPend: {
      background: t.amberSoft,
      color: t.amber,
      border: "none",
      fontSize: 12,
      padding: "4px 9px",
      borderRadius: 20,
      flexShrink: 0,
    },
    dock: {
      position: "fixed",
      bottom: 0,
      left: "50%",
      transform: "translateX(-50%)",
      width: "100%",
      maxWidth: 480,
      padding: "12px 20px 20px",
      background: `linear-gradient(to top, ${t.bg} 62%, rgba(251,248,241,0))`,
    },
    cta: {
      width: "100%",
      background: t.rose,
      color: "#fff",
      border: "none",
      borderRadius: 10,
      padding: "15px 16px",
      fontSize: 16,
      fontWeight: 500,
    },
    ctaSecundario: {
      width: "100%",
      background: t.surface,
      color: t.rose,
      border: `1.5px solid ${t.rose}`,
      borderRadius: 10,
      padding: "13px 16px",
      fontSize: 15,
      fontWeight: 500,
    },
    ctaGhost: {
      width: "100%",
      background: "none",
      color: t.inkSoft,
      border: `1px solid ${t.line}`,
      borderRadius: 10,
      padding: "13px 16px",
      fontSize: 15,
      marginTop: 10,
    },
    label: { display: "block", fontSize: 13, color: t.inkSoft, marginBottom: 6 },
    input: {
      width: "100%",
      background: t.surface,
      border: `1px solid ${t.line}`,
      borderRadius: 9,
      padding: "13px 13px",
      fontSize: 16,
      color: t.ink,
    },
    okMark: { position: "absolute", right: 13, top: 14, color: t.green, fontSize: 16 },
    sugBox: { background: t.surface, border: `1px solid ${t.line}`, borderRadius: 9, marginTop: 6, overflow: "hidden" },
    sugItem: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      width: "100%",
      background: "none",
      border: "none",
      borderBottom: `1px solid ${t.line}`,
      padding: "12px 13px",
      fontSize: 15,
      color: t.ink,
      textAlign: "left",
    },
    hintNova: { fontSize: 13, color: t.rose, margin: "8px 2px 0" },
    erro: { fontSize: 14, color: t.red, margin: "14px 0 0", lineHeight: 1.4 },
    filaBox: { background: t.surface, border: `1px solid ${t.line}`, borderRadius: 9, overflow: "hidden" },
    filaItem: {
      display: "flex",
      alignItems: "center",
      gap: 10,
      padding: "10px 12px",
      fontSize: 15,
      color: t.ink,
      borderBottom: `1px solid ${t.line}`,
    },
    filaPos: {
      width: 20,
      height: 20,
      borderRadius: 20,
      background: t.roseSoft,
      color: t.rose,
      fontSize: 12,
      lineHeight: "20px",
      textAlign: "center",
      flexShrink: 0,
    },
    addFila: {
      background: t.surface,
      border: `1px solid ${t.line}`,
      borderRadius: 9,
      padding: "0 14px",
      fontSize: 14,
      color: t.ink,
      flexShrink: 0,
    },
    filaTag: {
      background: t.roseSoft,
      color: t.rose,
      fontSize: 11,
      padding: "2px 6px",
      borderRadius: 4,
      flexShrink: 0,
    },
    passaBox: {
      background: t.roseSoft,
      borderRadius: 10,
      padding: 14,
      marginBottom: 18,
    },
    passaTxt: { fontSize: 14, color: t.ink, lineHeight: 1.45, marginBottom: 11 },
    passaBtn: {
      width: "100%",
      background: t.rose,
      color: "#fff",
      border: "none",
      borderRadius: 8,
      padding: "12px",
      fontSize: 15,
      fontWeight: 500,
    },
    segOnEscopo: { background: t.roseSoft, borderColor: t.roseSoft, color: t.rose, fontWeight: 500 },
    escopoInfo: { fontSize: 13, color: t.inkSoft, margin: "12px 2px 10px" },
    cardExport: {
      width: "100%",
      background: "none",
      border: "none",
      borderTop: `1px solid ${t.line}`,
      padding: "11px",
      fontSize: 14,
      color: t.rose,
    },
    exportTxt: {
      width: "100%",
      height: 200,
      background: t.surface,
      color: t.ink,
      border: `1px solid ${t.line}`,
      borderRadius: 9,
      padding: 12,
      fontSize: 13,
      lineHeight: 1.6,
      resize: "none",
      fontFamily: sans,
    },
    fotoImg: {
      width: "100%",
      maxHeight: 260,
      objectFit: "cover",
      borderRadius: 9,
      border: `1px solid ${t.line}`,
      display: "block",
    },
    fotoAdd: {
      display: "block",
      width: "100%",
      textAlign: "center",
      background: t.surface,
      border: `1px dashed ${t.line}`,
      borderRadius: 9,
      padding: "20px 12px",
      fontSize: 15,
      color: t.inkSoft,
      cursor: "pointer",
    },
    fotoVazia: {
      background: t.surface,
      border: `1px solid ${t.line}`,
      borderRadius: 9,
      padding: "20px 12px",
      fontSize: 15,
      color: t.inkSoft,
      textAlign: "center",
    },
    fotoTag: {
      background: "#F1ECE2",
      color: t.inkSoft,
      fontSize: 11,
      padding: "2px 6px",
      borderRadius: 4,
      flexShrink: 0,
    },
    histBox: {
      background: t.roseSoft,
      borderRadius: 10,
      padding: 14,
      marginBottom: 18,
    },
    segmento: { display: "flex", gap: 8 },
    segBtn: {
      flex: 1,
      background: t.surface,
      border: `1px solid ${t.line}`,
      borderRadius: 9,
      padding: "12px",
      fontSize: 15,
      color: t.inkSoft,
    },
    segOnPend: { background: t.amberSoft, borderColor: t.amberSoft, color: t.amber, fontWeight: 500 },
    segOnPago: { background: t.greenSoft, borderColor: t.greenSoft, color: t.green, fontWeight: 500 },
    overlay: {
      position: "fixed",
      inset: 0,
      background: "rgba(69,46,16,0.42)",
      display: "flex",
      alignItems: "flex-end",
      justifyContent: "center",
      zIndex: 50,
    },
    sheet: {
      width: "100%",
      maxWidth: 480,
      background: t.bg,
      borderRadius: "16px 16px 0 0",
      maxHeight: "92vh",
      display: "flex",
      flexDirection: "column",
    },
    sheetHead: { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "16px 20px 10px" },
    sheetTitle: { fontFamily: display, fontWeight: 600, fontSize: 23, color: t.ink },
    cliRow: {
      width: "100%",
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      gap: 12,
      background: t.surface,
      border: `1px solid ${t.line}`,
      borderRadius: 12,
      padding: "14px",
      marginBottom: 10,
    },
    checkRow: {
      display: "flex",
      gap: 11,
      alignItems: "flex-start",
      width: "100%",
      background: "none",
      border: "none",
      padding: "16px 0 0",
      fontSize: 15,
      color: t.ink,
    },
    checkBox: {
      width: 22,
      height: 22,
      borderRadius: 6,
      border: `1.5px solid ${t.line}`,
      background: t.surface,
      color: "#fff",
      fontSize: 13,
      lineHeight: "20px",
      textAlign: "center",
      flexShrink: 0,
    },
    checkOn: { background: t.rose, borderColor: t.rose },
    checkHelp: { display: "block", fontSize: 13, color: t.inkSoft, marginTop: 3, lineHeight: 1.4 },
    toast: {
      position: "fixed",
      bottom: 92,
      left: "50%",
      transform: "translateX(-50%)",
      background: t.ink,
      color: "#fff",
      fontSize: 14,
      padding: "10px 16px",
      borderRadius: 8,
      zIndex: 60,
    },
    /* conexão, conta e equipe */
    faixa: {
      margin: "12px 20px 0",
      background: t.amberSoft,
      color: t.amber,
      padding: "9px 12px",
      borderRadius: 8,
      fontSize: 13,
      lineHeight: 1.45,
    },
    faixaErro: { background: t.roseSoft, color: t.rose },
    nota: { fontSize: 14, color: t.inkSoft, lineHeight: 1.55, margin: "0 0 14px" },
    notaPequena: { fontSize: 13, color: t.inkSoft, lineHeight: 1.5, margin: "8px 2px 0" },
    ok: { fontSize: 14, color: t.green, margin: "14px 0 0", lineHeight: 1.45 },
    pessoa: { display: "flex", alignItems: "center", gap: 10, padding: "12px 0", borderBottom: `1px solid ${t.line}` },
    pessoaEmail: {
      flex: 1,
      minWidth: 0,
      fontSize: 15,
      color: t.ink,
      overflow: "hidden",
      textOverflow: "ellipsis",
      whiteSpace: "nowrap",
    },
    pessoaPapel: {
      fontSize: 12,
      color: t.inkSoft,
      background: "#F1ECE2",
      padding: "2px 8px",
      borderRadius: 20,
      flexShrink: 0,
    },
    linkAcao: { background: "none", border: "none", color: t.rose, fontSize: 14, padding: 6, flexShrink: 0 },
    botaoLink: {
      display: "block",
      width: "100%",
      textAlign: "center",
      textDecoration: "none",
      background: "none",
      color: t.inkSoft,
      border: `1px solid ${t.line}`,
      borderRadius: 10,
      padding: "13px 16px",
      fontSize: 15,
      marginTop: 10,
    },
  };

  // app/util.js
  var norm = (s) =>
    (s || "")
      .trim()
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/\s+/g, " ");
  var brl = (n) => (Number(n) || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  var preencher = (txt, vals) => String(txt || "").replace(/\{(\w+)\}/g, (m, k) => (vals[k] !== void 0 ? vals[k] : m));
  var dataCurta = (k) => {
    const [y, m, d] = k.split("-");
    return `${d}/${m}/${y}`;
  };
  function csvVendas(vendas, clientes) {
    const mapa = {};
    clientes.forEach((c) => (mapa[c.id] = c));
    const esc = (x) => `"${String(x === void 0 || x === null ? "" : x).replace(/"/g, '""')}"`;
    const linhas = [["Data", "Cliente", "Codigo", "Peca", "Valor", "Situacao"].join(";")];
    [...vendas]
      .sort((a, b) => a.data.localeCompare(b.data) || a.criadaEm - b.criadaEm)
      .forEach((v) => {
        const c = mapa[v.clienteId] || {};
        linhas.push(
          [
            esc(dataCurta(v.data)),
            esc(c.nome || ""),
            esc(v.codigo),
            esc(v.peca),
            esc(v.valor.toFixed(2).replace(".", ",")),
            esc(v.brinde ? "Brinde" : v.pago ? "Pago" : "Pendente"),
          ].join(";"),
        );
      });
    return linhas.join("\r\n");
  }

  // app/mensagens.js
  function numeroDoWhatsapp(whatsapp) {
    let d = String(whatsapp || "").replace(/\D/g, "");
    if (d.length === 10 || d.length === 11) d = `55${d}`;
    return d.length >= 12 && d.length <= 15 ? d : "";
  }
  function linkDoWhatsapp(whatsapp, texto) {
    const numero = numeroDoWhatsapp(whatsapp);
    return `https://wa.me/${numero}?text=${encodeURIComponent(texto)}`;
  }

  // app/fretes/base.js
  var brlCentavos = (c) => brl((Number(c) || 0) / 100);
  var lerNumero = (s) => {
    if (typeof s === "number") return s;
    let x = String(s || "")
      .trim()
      .replace(/[^\d,.-]/g, "");
    if (!x) return NaN;
    if (x.includes(",")) x = x.replace(/\./g, "").replace(",", ".");
    return Number(x);
  };
  var soDigitos = (s) => String(s || "").replace(/\D/g, "");
  var num = (n) => Number(n).toLocaleString("pt-BR", { maximumFractionDigits: 2 });
  var pesoTexto = (kg) => {
    const n = Number(kg);
    if (!Number.isFinite(n) || n <= 0) return "";
    return n < 1 ? `${Math.round(n * 1e3)} g` : `${num(n)} kg`;
  };
  var dataHora = (ms) => {
    if (!ms) return "";
    const d = new Date(ms);
    const dia = d.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" });
    const hora = d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
    return `${dia} às ${hora}`;
  };
  var diaMes = (chave) => {
    const [, m, d] = String(chave || "").split("-");
    return d && m ? `${d}/${m}` : "";
  };
  var httpsOuVazio = (url) => {
    try {
      const u = new URL(String(url || ""));
      return u.protocol === "https:" ? u.href : "";
    } catch {
      return "";
    }
  };
  var CAIXAS_PADRAO = [
    { id: "p", nome: "Pequena", altura: 6, largura: 20, comprimento: 25 },
    { id: "m", nome: "Média", altura: 10, largura: 25, comprimento: 32 },
    { id: "g", nome: "Grande", altura: 15, largura: 30, comprimento: 40 },
  ];
  var MENSAGEM_LINK_PADRAO =
    "Oi {nome}! Seu pedido está separado. Abra o link, digite o seu CEP, escolha o frete e pague tudo de uma vez (Pix, cartão de crédito ou débito): {link}";
  var REMETENTE_VAZIO = {
    nome: "",
    telefone: "",
    email: "",
    cep: "",
    endereco: "",
    numero: "",
    complemento: "",
    bairro: "",
    cidade: "",
    uf: "",
  };
  var CONFIG_FRETE_PADRAO = {
    origemCep: "",
    caixas: CAIXAS_PADRAO,
    transportadoras: ["Correios", "Jadlog"],
    mostrarOutras: false,
    pixValidadeMin: 1440,
    provedorPagamento: "asaas",
    formaPagamento: "checkout",
    parcelasMax: 3,
    parcelasAPartirDe: 120,
    siteUrl: "",
    etiquetaPublica: true,
    naoComercial: true,
    valorDeclaradoPadrao: 50,
    conteudoPadrao: "Roupas",
    remetente: REMETENTE_VAZIO,
    mensagemLink: MENSAGEM_LINK_PADRAO,
  };
  function configDoBanco(raw) {
    const r = raw && typeof raw === "object" ? raw : {};
    const caixas = Array.isArray(r.caixas) && r.caixas.length ? r.caixas.filter((c) => c && c.id) : CAIXAS_PADRAO;
    return {
      ...CONFIG_FRETE_PADRAO,
      ...r,
      caixas: caixas.length ? caixas : CAIXAS_PADRAO,
      transportadoras:
        Array.isArray(r.transportadoras) && r.transportadoras.length
          ? r.transportadoras
          : CONFIG_FRETE_PADRAO.transportadoras,
      remetente: { ...REMETENTE_VAZIO, ...(r.remetente || {}) },
      mensagemLink: r.mensagemLink || MENSAGEM_LINK_PADRAO,
    };
  }
  var linkDoFrete = (config, token) => {
    const base = (config.siteUrl || window.location.origin).replace(/\/+$/, "");
    return `${base}/f/${token}`;
  };
  var S2 = {
    screen: { minHeight: "100vh", background: t.bg, fontFamily: sans, color: t.ink },
    frame: {
      maxWidth: 480,
      margin: "0 auto",
      minHeight: "100vh",
      background: t.bg,
      position: "relative",
      paddingBottom: 110,
    },
    header: { padding: "16px 20px 0" },
    brandRow: { display: "flex", justifyContent: "space-between", alignItems: "center" },
    brand: {
      fontFamily: display,
      fontWeight: 600,
      fontSize: 17,
      letterSpacing: "0.2em",
      textTransform: "uppercase",
      color: t.ink,
    },
    linkBtn: {
      background: "none",
      border: "none",
      color: t.inkSoft,
      fontSize: 14,
      padding: 6,
      fontFamily: "inherit",
      cursor: "pointer",
    },
    linkRose: {
      background: "none",
      border: "none",
      color: t.rose,
      fontSize: 14,
      padding: "6px 0",
      fontFamily: "inherit",
      cursor: "pointer",
      textDecoration: "underline",
      textUnderlineOffset: 3,
    },
    titulo: { fontFamily: display, fontWeight: 600, fontSize: 32, lineHeight: 1.1, margin: "14px 0 2px", color: t.ink },
    subtitulo: { fontSize: 14, color: t.inkSoft, margin: "0 0 4px" },
    chips: { display: "flex", gap: 8, overflowX: "auto", padding: "14px 20px 2px", scrollbarWidth: "none" },
    chip: {
      flexShrink: 0,
      background: t.surface,
      border: `1px solid ${t.line}`,
      borderRadius: 20,
      padding: "8px 13px",
      fontSize: 14,
      color: t.inkSoft,
      fontFamily: "inherit",
      cursor: "pointer",
    },
    chipOn: { background: t.roseSoft, borderColor: t.roseSoft, color: t.rose, fontWeight: 500 },
    esteira: {
      display: "grid",
      gridTemplateColumns: "repeat(5, minmax(118px, 1fr))",
      gap: 8,
      overflowX: "auto",
      padding: "14px 20px 2px",
      scrollbarWidth: "none",
    },
    etapa: {
      position: "relative",
      display: "flex",
      flexDirection: "column",
      alignItems: "flex-start",
      textAlign: "left",
      background: t.surface,
      border: `1px solid ${t.line}`,
      borderRadius: 14,
      padding: "11px 12px",
      fontFamily: "inherit",
      color: t.ink,
      cursor: "pointer",
      minWidth: 118,
    },
    etapaOn: { background: t.ink, borderColor: t.ink, color: "#FFFEFB" },
    etapaNumero: { fontFamily: display, fontWeight: 600, fontSize: 30, lineHeight: 1 },
    etapaNome: { fontSize: 14, fontWeight: 500, marginTop: 6 },
    etapaAjuda: { fontSize: 12, opacity: 0.7, marginTop: 1 },
    etapaSeta: { position: "absolute", right: 8, top: 8, fontSize: 18, opacity: 0.35 },
    grupoTitulo: { fontFamily: display, fontWeight: 600, fontSize: 22, color: t.ink, margin: "16px 0 8px" },
    grupoConta: { fontFamily: "inherit", fontSize: 14, fontWeight: 400, color: t.inkFaint },
    secaoAba: {
      flexShrink: 0,
      background: "none",
      border: "none",
      borderBottom: "2px solid transparent",
      padding: "8px 2px",
      marginRight: 12,
      fontSize: 15,
      color: t.inkSoft,
      fontFamily: "inherit",
      cursor: "pointer",
    },
    secaoAbaOn: { color: t.ink, borderBottomColor: t.rose, fontWeight: 500 },
    list: { padding: "14px 20px 0" },
    empty: { padding: "48px 8px", textAlign: "center" },
    emptyTitle: { fontFamily: display, fontWeight: 600, fontSize: 22, color: t.ink, margin: "0 0 8px" },
    emptyTxt: { fontSize: 15, color: t.inkSoft, margin: 0, lineHeight: 1.5 },
    card: {
      display: "block",
      width: "100%",
      textAlign: "left",
      background: t.surface,
      borderRadius: 12,
      border: `1px solid ${t.line}`,
      marginBottom: 12,
      padding: 14,
      fontFamily: "inherit",
      color: t.ink,
      cursor: "pointer",
    },
    cardTop: { display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12 },
    cliNome: {
      fontSize: 16,
      fontWeight: 500,
      color: t.ink,
      overflow: "hidden",
      textOverflow: "ellipsis",
      whiteSpace: "nowrap",
    },
    cliSub: { fontSize: 13, color: t.inkSoft, marginTop: 3, lineHeight: 1.4 },
    preco: { fontFamily: display, fontWeight: 600, fontSize: 22, color: t.ink, whiteSpace: "nowrap" },
    chipStatus: { display: "inline-block", marginTop: 8, fontSize: 12, padding: "3px 9px", borderRadius: 20 },
    alertaLinha: {
      marginTop: 10,
      background: t.roseSoft,
      color: t.rose,
      fontSize: 13,
      lineHeight: 1.4,
      padding: "8px 10px",
      borderRadius: 8,
    },
    dock: {
      position: "fixed",
      bottom: 0,
      left: "50%",
      transform: "translateX(-50%)",
      width: "100%",
      maxWidth: 480,
      padding: "12px 20px 20px",
      background: `linear-gradient(to top, ${t.bg} 62%, rgba(251,248,241,0))`,
      zIndex: 20,
    },
    cta: {
      width: "100%",
      background: t.rose,
      color: "#fff",
      border: "none",
      borderRadius: 10,
      padding: "15px 16px",
      fontSize: 16,
      fontWeight: 500,
      fontFamily: "inherit",
      cursor: "pointer",
      display: "block",
      textAlign: "center",
      textDecoration: "none",
      boxSizing: "border-box",
    },
    ctaGhost: {
      width: "100%",
      background: "none",
      color: t.inkSoft,
      border: `1px solid ${t.line}`,
      borderRadius: 10,
      padding: "13px 16px",
      fontSize: 15,
      marginTop: 10,
      fontFamily: "inherit",
      cursor: "pointer",
      display: "block",
      textAlign: "center",
      textDecoration: "none",
      boxSizing: "border-box",
    },
    ctaVerde: {
      width: "100%",
      background: t.green,
      color: "#fff",
      border: "none",
      borderRadius: 10,
      padding: "15px 16px",
      fontSize: 16,
      fontWeight: 500,
      fontFamily: "inherit",
      cursor: "pointer",
      display: "block",
      textAlign: "center",
      textDecoration: "none",
      boxSizing: "border-box",
    },
    label: { display: "block", fontSize: 13, color: t.inkSoft, marginBottom: 6, marginTop: 16 },
    input: {
      width: "100%",
      background: t.surface,
      border: `1px solid ${t.line}`,
      borderRadius: 9,
      padding: "13px 13px",
      fontSize: 16,
      color: t.ink,
      fontFamily: "inherit",
      boxSizing: "border-box",
    },
    textarea: {
      width: "100%",
      background: t.surface,
      color: t.ink,
      border: `1px solid ${t.line}`,
      borderRadius: 9,
      padding: 12,
      fontSize: 14,
      lineHeight: 1.5,
      resize: "vertical",
      fontFamily: "inherit",
      boxSizing: "border-box",
    },
    ajuda: { fontSize: 13, color: t.inkSoft, lineHeight: 1.5, margin: "6px 2px 0" },
    erro: { fontSize: 14, color: t.red, margin: "14px 0 0", lineHeight: 1.4 },
    sugBox: { background: t.surface, border: `1px solid ${t.line}`, borderRadius: 9, marginTop: 6, overflow: "hidden" },
    sugItem: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      width: "100%",
      background: "none",
      border: "none",
      borderBottom: `1px solid ${t.line}`,
      padding: "12px 13px",
      fontSize: 15,
      color: t.ink,
      textAlign: "left",
      fontFamily: "inherit",
      cursor: "pointer",
    },
    segmento: { display: "flex", gap: 8, flexWrap: "wrap" },
    segBtn: {
      flex: "1 1 0",
      minWidth: 90,
      background: t.surface,
      border: `1px solid ${t.line}`,
      borderRadius: 9,
      padding: "11px 8px",
      fontSize: 14,
      color: t.inkSoft,
      fontFamily: "inherit",
      cursor: "pointer",
      textAlign: "center",
      lineHeight: 1.3,
    },
    segOn: { background: t.roseSoft, borderColor: t.roseSoft, color: t.rose, fontWeight: 500 },
    dica: {
      background: t.surface,
      border: `1px solid ${t.line}`,
      borderRadius: 20,
      padding: "6px 11px",
      fontSize: 13,
      color: t.inkSoft,
      fontFamily: "inherit",
      cursor: "pointer",
    },
    overlay: {
      position: "fixed",
      inset: 0,
      background: "rgba(69,46,16,0.42)",
      display: "flex",
      alignItems: "flex-end",
      justifyContent: "center",
      zIndex: 50,
    },
    sheet: {
      width: "100%",
      maxWidth: 480,
      background: t.bg,
      borderRadius: "16px 16px 0 0",
      maxHeight: "92vh",
      display: "flex",
      flexDirection: "column",
    },
    sheetHead: { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "16px 20px 10px" },
    sheetTitle: { fontFamily: display, fontWeight: 600, fontSize: 23, color: t.ink },
    sheetBody: { padding: "4px 20px 24px", overflowY: "auto" },
    bloco: { background: t.surface, border: `1px solid ${t.line}`, borderRadius: 12, padding: 14, marginTop: 14 },
    blocoTitulo: { fontSize: 12, letterSpacing: 0.6, textTransform: "uppercase", color: t.inkFaint, margin: "0 0 8px" },
    linha: { display: "flex", justifyContent: "space-between", gap: 12, fontSize: 15, padding: "5px 0", color: t.ink },
    linhaRot: { color: t.inkSoft },
    caixaAviso: {
      background: t.amberSoft,
      color: t.amber,
      fontSize: 14,
      lineHeight: 1.45,
      padding: "11px 13px",
      borderRadius: 9,
      marginTop: 14,
    },
    caixaErro: {
      background: t.redSoft,
      color: t.red,
      fontSize: 14,
      lineHeight: 1.45,
      padding: "11px 13px",
      borderRadius: 9,
      marginTop: 14,
    },
    caixaOk: {
      background: t.greenSoft,
      color: t.green,
      fontSize: 14,
      lineHeight: 1.45,
      padding: "11px 13px",
      borderRadius: 9,
      marginTop: 14,
    },
    codigoLinha: {
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 10,
      background: "#F1ECE2",
      borderRadius: 9,
      padding: "10px 12px",
      marginTop: 8,
    },
    codigoTxt: { fontSize: 14, wordBreak: "break-all", color: t.ink, flex: 1, minWidth: 0 },
    toast: {
      position: "fixed",
      bottom: 92,
      left: "50%",
      transform: "translateX(-50%)",
      background: t.ink,
      color: "#fff",
      fontSize: 14,
      padding: "10px 16px",
      borderRadius: 8,
      zIndex: 60,
      maxWidth: "calc(100% - 40px)",
      textAlign: "center",
    },
    toastPago: { background: t.green },
  };

  // app/fretes/dados.js
  var ErroDaApi = class extends Error {
    constructor(mensagem, { status = 0, codigo = "" } = {}) {
      super(mensagem);
      this.name = "ErroDaApi";
      this.status = status;
      this.codigo = codigo;
    }
    /** O login não vale mais (nunca entrou ou a sessão acabou). */
    get semLogin() {
      return this.status === 401;
    }
  };
  var PRAZO_PADRAO_MS = 13e4;
  async function pedir(metodo, caminho, corpo, prazoMs = PRAZO_PADRAO_MS) {
    const controle = new AbortController();
    const relogio = setTimeout(() => controle.abort(), prazoMs);
    let resposta;
    let texto;
    try {
      resposta = await fetch(caminho, {
        method: metodo,
        headers: corpo === void 0 ? {} : { "Content-Type": "application/json" },
        body: corpo === void 0 ? void 0 : JSON.stringify(corpo),
        credentials: "same-origin",
        signal: controle.signal,
      });
      texto = await resposta.text();
    } catch (e) {
      const demorou = e && e.name === "AbortError";
      throw new ErroDaApi(
        demorou
          ? "O servidor demorou demais para responder. Confira na lista se deu certo antes de tentar de novo."
          : "Sem conexão com o servidor. Confira a internet e tente de novo.",
        { codigo: demorou ? "demorou" : "sem_rede" },
      );
    } finally {
      clearTimeout(relogio);
    }
    let json = null;
    try {
      json = JSON.parse(texto);
    } catch {
      json = null;
    }
    if (resposta.ok && json) return json;
    const doServidor = json && typeof json.erro === "string" ? json.erro : "";
    const codigo = (json && typeof json.codigo === "string" && json.codigo) || "";
    if (resposta.status === 401)
      throw new ErroDaApi("Sua sessão acabou. Entre de novo no app da live.", {
        status: 401,
        codigo: "nao_autenticado",
      });
    if (resposta.status === 429)
      throw new ErroDaApi(doServidor || "Muitos pedidos seguidos. Espere um pouco e tente de novo.", {
        status: 429,
        codigo,
      });
    if (resposta.status >= 500)
      throw new ErroDaApi(doServidor || "O servidor teve um problema agora. Tente de novo em instantes.", {
        status: resposta.status,
        codigo,
      });
    throw new ErroDaApi(doServidor || "Não deu certo. Tente de novo.", { status: resposta.status, codigo });
  }
  async function chamar(comando, dados) {
    const r = await pedir("POST", `/api/admin/${encodeURIComponent(comando)}`, dados || {});
    return Object.prototype.hasOwnProperty.call(r, "data") ? r.data : null;
  }
  var quemSou = () => pedir("GET", "/api/auth/eu", void 0, 2e4);
  function aplicar(mapa, resposta, colecao) {
    if (resposta.reiniciar) mapa.clear();
    for (const m of resposta.mudancas || []) {
      if (m.c !== colecao) continue;
      if (m.a) mapa.delete(m.i);
      else mapa.set(m.i, { ...m.d, id: m.i });
    }
    return resposta.ate;
  }
  async function lerDadosDaLive() {
    const mapas = {
      clientes: /* @__PURE__ */ new Map(),
      vendas: /* @__PURE__ */ new Map(),
      estampas: /* @__PURE__ */ new Map(),
    };
    let desde = 0;
    for (let volta = 0; volta < 60; volta += 1) {
      const r = await pedir("GET", `/api/app/estado?desde=${desde}&c=clientes,vendas,estampas`, void 0, 3e4);
      let ate = desde;
      for (const col of Object.keys(mapas)) ate = aplicar(mapas[col], r, col);
      desde = ate;
      if (r.completo) break;
    }
    return {
      clientes: [...mapas.clientes.values()],
      vendas: [...mapas.vendas.values()],
      estampas: [...mapas.estampas.values()],
    };
  }
  var gravarNoApp = (ops) => pedir("POST", "/api/app/gravar", { ops }, 3e4);
  var statusDaLive = () => pedir("GET", "/api/cliente/live", void 0, 15e3);
  var marcarLive = (aoVivo) => pedir("POST", "/api/app/live", { aoVivo }, 15e3);
  async function listarClientes() {
    const mapa = /* @__PURE__ */ new Map();
    let desde = 0;
    for (let volta = 0; volta < 40; volta += 1) {
      const r = await pedir("GET", `/api/app/estado?desde=${desde}&c=clientes`, void 0, 3e4);
      desde = aplicar(mapa, r, "clientes");
      if (r.completo) break;
    }
    return [...mapa.values()];
  }
  var INTERVALO_VISIVEL_MS = 6e3;
  var INTERVALO_ESCONDIDA_MS = 6e4;
  var INTERVALO_MAXIMO_MS = 6e4;
  function acompanharFretes({
    aoAtualizar,
    aoFalhar,
    aoPerderLogin,
    documento = globalThis.document,
    janela = globalThis.window,
  }) {
    const mapa = /* @__PURE__ */ new Map();
    let posicao = 0;
    let primeira = true;
    let rodando = true;
    let falhasSeguidas = 0;
    let relogio = null;
    let andamento = null;
    const ordenada = () => [...mapa.values()].sort((a, b) => (Number(b.criadoEm) || 0) - (Number(a.criadoEm) || 0));
    async function conferir() {
      let mudou = primeira || falhasSeguidas > 0;
      try {
        for (let volta = 0; volta < 20; volta += 1) {
          const r = await chamar("listarFretes", { desde: posicao });
          const antes = mapa.size;
          posicao = aplicar(mapa, r, "fretes");
          if (r.reiniciar || (r.mudancas || []).some((m) => m.c === "fretes") || mapa.size !== antes) mudou = true;
          if (r.completo) break;
        }
        falhasSeguidas = 0;
        primeira = false;
        if (mudou && rodando) aoAtualizar(ordenada());
      } catch (e) {
        if (!rodando) return;
        if (e instanceof ErroDaApi && e.semLogin) {
          parar();
          aoPerderLogin();
          return;
        }
        falhasSeguidas += 1;
        aoFalhar(e instanceof ErroDaApi ? e : new ErroDaApi("Não consegui atualizar a lista agora."));
      }
    }
    const intervalo = () => {
      if (falhasSeguidas > 0) return Math.min(INTERVALO_MAXIMO_MS, INTERVALO_VISIVEL_MS * 2 ** (falhasSeguidas - 1));
      return documento && documento.visibilityState === "hidden" ? INTERVALO_ESCONDIDA_MS : INTERVALO_VISIVEL_MS;
    };
    function agendar(ms) {
      clearTimeout(relogio);
      if (rodando) relogio = setTimeout(ciclo, ms);
    }
    async function ciclo() {
      if (!andamento) {
        andamento = conferir().finally(() => {
          andamento = null;
        });
      }
      await andamento;
      agendar(intervalo());
    }
    function conferirAgora() {
      if (rodando) {
        clearTimeout(relogio);
        ciclo();
      }
    }
    const aoVoltar = () => {
      if (!documento || documento.visibilityState !== "hidden") {
        falhasSeguidas = 0;
        conferirAgora();
      }
    };
    function parar() {
      rodando = false;
      clearTimeout(relogio);
      if (janela) {
        janela.removeEventListener("online", aoVoltar);
        janela.removeEventListener("focus", aoVoltar);
      }
      if (documento) documento.removeEventListener("visibilitychange", aoVoltar);
    }
    if (janela) {
      janela.addEventListener("online", aoVoltar);
      janela.addEventListener("focus", aoVoltar);
    }
    if (documento) documento.addEventListener("visibilitychange", aoVoltar);
    ciclo();
    return { parar, conferirAgora };
  }

  // app/fretes/componentes.jsx
  function Folha({ titulo, onClose, children }) {
    return h(
      "div",
      { class: "painel-fundo-folha", style: S2.overlay, onClick: onClose },
      h(
        "div",
        {
          class: "painel-folha",
          style: S2.sheet,
          onClick: (e) => e.stopPropagation(),
          role: "dialog",
          "aria-modal": "true",
          "aria-label": titulo,
        },
        h(
          "div",
          { style: S2.sheetHead },
          h("span", { style: S2.sheetTitle }, titulo),
          h("button", { style: S2.linkBtn, onClick: onClose }, "Fechar"),
        ),
        h("div", { style: S2.sheetBody }, children),
      ),
    );
  }
  async function copiarTexto(texto) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(texto);
        return true;
      }
    } catch {}
    try {
      const a = document.createElement("textarea");
      a.value = texto;
      a.setAttribute("readonly", "");
      a.style.position = "fixed";
      a.style.opacity = "0";
      document.body.appendChild(a);
      a.select();
      const ok = document.execCommand("copy");
      a.remove();
      return ok;
    } catch {
      return false;
    }
  }
  function LinhaCopiavel({ texto, rotulo = "Copiar", onCopiado }) {
    return h(
      "div",
      { style: S2.codigoLinha },
      h("span", { style: S2.codigoTxt }, texto),
      h(
        "button",
        {
          style: S2.linkRose,
          onClick: async () => onCopiado(await copiarTexto(texto)),
        },
        rotulo,
      ),
    );
  }
  function ChipStatus({ cor, children }) {
    const cores = {
      amber: { background: t.amberSoft, color: t.amber },
      green: { background: t.greenSoft, color: t.green },
      rose: { background: t.roseSoft, color: t.rose },
      neutral: { background: "#F1ECE2", color: t.inkSoft },
    };
    return h("span", { style: { ...S2.chipStatus, ...(cores[cor] || cores.neutral) } }, children);
  }
  function BotaoAcao({ estilo = S2.cta, ocupado, rotulo, rotuloOcupado, onClick, desabilitado }) {
    return h(
      "button",
      {
        style: { ...estilo, opacity: ocupado || desabilitado ? 0.6 : 1 },
        disabled: ocupado || desabilitado,
        onClick,
      },
      ocupado ? rotuloOcupado || "Aguarde…" : rotulo,
    );
  }
  function ConfirmarDuplo({ rotulo, rotuloConfirma, onConfirma, ocupado }) {
    const [pedindo, setPedindo] = useState(false);
    if (!pedindo) {
      return h("button", { style: S2.ctaGhost, onClick: () => setPedindo(true) }, rotulo);
    }
    return h(
      "div",
      { style: S2.caixaErro },
      h("div", { style: { marginBottom: 10 } }, rotuloConfirma),
      h(
        "div",
        { style: { display: "flex", gap: 8 } },
        h(
          "button",
          {
            style: { ...S2.ctaGhost, marginTop: 0, flex: 1, background: t.surface },
            onClick: () => setPedindo(false),
            disabled: ocupado,
          },
          "Voltar",
        ),
        h(
          "button",
          {
            style: { ...S2.cta, flex: 1, padding: "13px 10px", fontSize: 15, opacity: ocupado ? 0.6 : 1 },
            disabled: ocupado,
            onClick: onConfirma,
          },
          ocupado ? "Aguarde…" : "Sim, cancelar",
        ),
      ),
    );
  }

  // app/fretes/secoes.jsx
  var ABERTOS = ["criado", "aguardando_pagamento"];
  var centavos = (v) => Math.round((Number(v) || 0) * 100);
  var primeiroNome = (s) =>
    String(s || "")
      .trim()
      .split(/\s+/)[0] || "";
  var plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;
  var MESES = [
    "janeiro",
    "fevereiro",
    "março",
    "abril",
    "maio",
    "junho",
    "julho",
    "agosto",
    "setembro",
    "outubro",
    "novembro",
    "dezembro",
  ];
  var E = {
    pagina: { padding: "6px 20px 0" },
    subtitulo: { fontSize: 15, color: t.inkSoft, margin: "0 0 6px", lineHeight: 1.5 },
    grade: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))", gap: 12, marginTop: 14 },
    numero: {
      display: "block",
      textAlign: "left",
      background: t.surface,
      border: `1px solid ${t.line}`,
      borderRadius: 16,
      padding: "14px 16px",
      fontFamily: "inherit",
      color: t.ink,
      cursor: "pointer",
      width: "100%",
    },
    numeroValor: {
      fontFamily: display,
      fontWeight: 600,
      fontSize: 30,
      lineHeight: 1.1,
      display: "block",
      marginTop: 6,
    },
    numeroRotulo: { fontSize: 13.5, color: t.inkSoft },
    numeroDetalhe: { fontSize: 12.5, color: t.inkFaint, marginTop: 2, display: "block" },
    secao: { fontFamily: display, fontWeight: 600, fontSize: 24, color: t.ink, margin: "28px 0 8px" },
    linha: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      gap: 12,
      padding: "11px 0",
      borderBottom: `1px solid ${t.line}`,
      fontSize: 15,
    },
    tabela: { width: "100%", borderCollapse: "collapse", fontSize: 14.5, marginTop: 6 },
    th: {
      textAlign: "left",
      fontWeight: 500,
      color: t.inkSoft,
      fontSize: 13,
      padding: "8px 8px 8px 0",
      borderBottom: `1px solid ${t.line}`,
    },
    td: { padding: "10px 8px 10px 0", borderBottom: `1px solid ${t.line}`, color: t.ink },
    caixaLive: {
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 14,
      flexWrap: "wrap",
      background: t.surface,
      border: `1px solid ${t.line}`,
      borderRadius: 16,
      padding: "14px 16px",
      marginTop: 14,
    },
    bolinha: (ligada) => ({
      display: "inline-block",
      width: 10,
      height: 10,
      borderRadius: 5,
      background: ligada ? t.red : t.inkFaint,
      marginRight: 8,
      boxShadow: ligada ? `0 0 0 4px ${t.redSoft}` : "none",
    }),
    botaoPequeno: {
      background: t.surface,
      border: `1px solid ${t.line}`,
      borderRadius: 10,
      padding: "9px 13px",
      fontSize: 14,
      color: t.ink,
      fontFamily: "inherit",
      cursor: "pointer",
      textDecoration: "none",
      display: "inline-block",
    },
    botaoForte: {
      background: t.rose,
      border: "none",
      borderRadius: 10,
      padding: "10px 14px",
      fontSize: 14,
      color: "#fff",
      fontFamily: "inherit",
      cursor: "pointer",
      fontWeight: 500,
    },
    acoes: { display: "flex", gap: 8, flexWrap: "wrap", marginTop: 10 },
  };
  function situacaoDasClientes(dados, fretes) {
    const clientes = new Map((dados.clientes || []).map((c) => [c.id, c]));
    const porId = /* @__PURE__ */ new Map();
    const de = (id) => {
      if (!porId.has(id))
        porId.set(id, {
          id,
          cliente: clientes.get(id) || { id, nome: "(cliente apagada)" },
          abertas: [],
          brindes: [],
          pagasCentavos: 0,
          ultima: "",
          linkAberto: null,
          fretesPagos: 0,
        });
      return porId.get(id);
    };
    for (const v of dados.vendas || []) {
      if (!v.clienteId || !v.data) continue;
      const c = de(v.clienteId);
      if (v.data > c.ultima) c.ultima = v.data;
      if (v.brinde) {
        if (!v.usadoNoFrete) c.brindes.push(v);
      } else if (v.pago) c.pagasCentavos += centavos(v.valor);
      else if (Number(v.valor) > 0) c.abertas.push(v);
    }
    for (const f of fretes || []) {
      if (!f.clienteId || !porId.has(f.clienteId)) continue;
      const c = porId.get(f.clienteId);
      if (ABERTOS.includes(f.status) && (!c.linkAberto || f.criadoEm > c.linkAberto.criadoEm)) c.linkAberto = f;
      if (f.tipo !== "pecas" && ["pago", "etiqueta", "postado", "entregue"].includes(f.status)) c.fretesPagos += 1;
    }
    return [...porId.values()].map((c) => {
      const aberto = c.abertas.reduce((t2, v) => t2 + centavos(v.valor), 0);
      const brinde = Math.min(
        aberto,
        c.brindes.reduce((t2, v) => t2 - centavos(v.valor), 0),
      );
      return { ...c, abertoCentavos: aberto, brindeCentavos: brinde, faltaCentavos: aberto - brinde };
    });
  }
  function mensagemDeCobranca(c, site) {
    const linhas = c.abertas
      .slice()
      .sort((a, b) => a.data.localeCompare(b.data))
      .map((v) => `• ${v.peca} — ${brl(Number(v.valor))}`);
    if (c.brindeCentavos) linhas.push(`• Brinde — desconto de ${brlCentavos(c.brindeCentavos)}`);
    const central = site ? `${site.replace(/\/+$/, "")}/minha-central` : "";
    return [
      `Oi, ${primeiroNome(c.cliente.nome)}! Suas peças da Delas para Elas:`,
      ...linhas,
      `Total das peças: ${brlCentavos(c.faltaCentavos)}`,
      central
        ? `Para pagar e escolher o frete, entre na sua central com o seu e-mail: ${central}`
        : "Me avise para eu mandar o link de pagamento com o frete.",
    ].join("\n");
  }
  function CaixaDaLive({ live, onLive }) {
    const [ocupado, setOcupado] = useState(false);
    const mudar = async (aoVivo) => {
      setOcupado(true);
      try {
        await onLive(aoVivo);
      } finally {
        setOcupado(false);
      }
    };
    const ligada = !!(live && live.aoVivo);
    return h(
      "div",
      { style: E.caixaLive },
      h(
        "div",
        null,
        h(
          "div",
          { style: { fontWeight: 500, fontSize: 16 } },
          h("span", { style: E.bolinha(ligada) }),
          ligada ? "As clientes estão vendo: “estamos ao vivo”" : "Sem aviso de live agora",
        ),
        h(
          "div",
          { style: { ...E.numeroDetalhe, fontSize: 13 } },
          ligada
            ? `Ligado às ${new Date(live.desde).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}. Some sozinho depois de 6 horas.`
            : "Ligue quando começar: aparece na área das clientes, até na tela de entrada.",
        ),
      ),
      h(BotaoAcao, {
        estilo: ligada ? E.botaoPequeno : E.botaoForte,
        ocupado,
        rotulo: ligada ? "A live acabou" : "Avisar que estou ao vivo",
        rotuloOcupado: "Salvando…",
        onClick: () => mudar(!ligada),
      }),
    );
  }
  function Numero({ rotulo, valor, detalhe, onClick }) {
    return h(
      "button",
      { style: E.numero, onClick },
      h("span", { style: E.numeroRotulo }, rotulo),
      h("span", { style: E.numeroValor }, valor),
      detalhe && h("span", { style: E.numeroDetalhe }, detalhe),
    );
  }
  function PainelLoja({ fretes, dados, carregouDados, live, onLive, irPara, abrirFrete, agora }) {
    const situacoes = useMemo(() => situacaoDasClientes(dados, fretes), [dados, fretes]);
    const devendo = situacoes.filter((c) => c.faltaCentavos > 0);
    const falta = devendo.reduce((x, c) => x + c.faltaCentavos, 0);
    const aguardando = fretes.filter((f) => ABERTOS.includes(f.status));
    const paraEtiqueta = fretes.filter((f) => f.status === "pago");
    const paraPostar = fretes.filter((f) => f.status === "etiqueta");
    const caminho = fretes.filter((f) => f.status === "postado");
    const mes = new Date(agora - 3 * 36e5).toISOString().slice(0, 7);
    const doMes = (dados.vendas || []).filter(
      (v) => v.data && v.data.startsWith(mes) && !v.brinde && Number(v.valor) > 0,
    );
    const vendidoMes = doMes.reduce((x, v) => x + centavos(v.valor), 0);
    return h(
      "div",
      { style: E.pagina },
      h(CaixaDaLive, { live, onLive }),
      h(
        "div",
        { style: E.grade },
        h(Numero, {
          rotulo: "Falta pagar",
          valor: carregouDados ? brlCentavos(falta) : "…",
          detalhe: carregouDados ? plural(devendo.length, "cliente", "clientes") : "",
          onClick: () => irPara("pagamentos"),
        }),
        h(Numero, {
          rotulo: "Links esperando pagamento",
          valor: aguardando.length,
          detalhe: "clientes com link aberto",
          onClick: () => irPara("fretes", "aguardando"),
        }),
        h(Numero, {
          rotulo: "Falta enviar",
          valor: paraEtiqueta.length + paraPostar.length,
          detalhe: `${paraEtiqueta.length} sem etiqueta, ${paraPostar.length} para postar`,
          onClick: () => irPara("fretes", paraEtiqueta.length ? "etiqueta" : "postar"),
        }),
        h(Numero, {
          rotulo: "A caminho",
          valor: caminho.length,
          detalhe: "postados, ainda não entregues",
          onClick: () => irPara("fretes", "caminho"),
        }),
        h(Numero, {
          rotulo: `Vendido em ${MESES[Number(mes.slice(5)) - 1]}`,
          valor: carregouDados ? brlCentavos(vendidoMes) : "…",
          detalhe: carregouDados ? plural(doMes.length, "peça", "peças") : "",
          onClick: () => irPara("relatorios"),
        }),
      ),
      h("h2", { style: E.secao }, "O que fazer agora"),
      paraEtiqueta.length + paraPostar.length === 0 && !aguardando.length
        ? h(
            "p",
            { style: E.subtitulo },
            "Nada pendente nos fretes. Quando uma cliente pagar, ela aparece aqui para você gerar a etiqueta.",
          )
        : h(
            "div",
            null,
            [
              ...paraEtiqueta.map((f) => [f, "Pagou: gerar a etiqueta", "green"]),
              ...paraPostar.map((f) => [f, "Etiqueta pronta: levar para postar", "green"]),
              ...aguardando
                .slice(0, 6)
                .map((f) => [f, f.pagamento ? "Esperando o pagamento" : "Esperando escolher o frete", "amber"]),
            ].map(([f, txt, cor]) =>
              h(
                "button",
                {
                  key: f.id,
                  style: {
                    ...S2.card,
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: 12,
                  },
                  onClick: () => abrirFrete(f.id),
                },
                h(
                  "span",
                  { style: { minWidth: 0 } },
                  h("span", { style: S2.cliNome }, f.clienteNome),
                  h("span", { style: { ...S2.cliSub, display: "block" } }, dataHora(f.atualizadoEm || f.criadoEm)),
                ),
                h(ChipStatus, { cor }, txt),
              ),
            ),
          ),
    );
  }
  var FILTROS_PAGAMENTO = [
    ["falta", "Falta pagar", (c) => c.faltaCentavos > 0],
    ["link", "Link aberto", (c) => !!c.linkAberto],
    ["emdia", "Em dia", (c) => c.faltaCentavos <= 0],
    ["todas", "Todas", () => true],
  ];
  function LinhaDaCliente({ c, site, onCriarLink, onMarcarPagas, onFlash }) {
    const [aberta, setAberta] = useState(false);
    const [confirmando, setConfirmando] = useState(false);
    const [ocupado, setOcupado] = useState(false);
    const status = c.linkAberto
      ? c.linkAberto.tipo === "pecas"
        ? { txt: "Pagando as peças pelo site", cor: "amber" }
        : {
            txt: c.linkAberto.pagamento ? "Link enviado: esperando pagar" : "Link enviado: falta escolher o frete",
            cor: "amber",
          }
      : c.faltaCentavos > 0
        ? { txt: "Sem link de pagamento", cor: "rose" }
        : { txt: "Em dia", cor: "green" };
    const whats = c.cliente.whatsapp ? linkDoWhatsapp(c.cliente.whatsapp, mensagemDeCobranca(c, site)) : "";
    const marcar = async () => {
      setOcupado(true);
      try {
        await onMarcarPagas(c);
        onFlash(`${primeiroNome(c.cliente.nome)}: peças marcadas como pagas`);
        setConfirmando(false);
      } catch (e) {
        onFlash(e.message);
      }
      setOcupado(false);
    };
    return h(
      "div",
      { style: { ...S2.card, cursor: "default" } },
      h(
        "button",
        {
          style: {
            ...S2.cardTop,
            width: "100%",
            background: "none",
            border: "none",
            padding: 0,
            fontFamily: "inherit",
            color: t.ink,
            cursor: "pointer",
            textAlign: "left",
          },
          onClick: () => setAberta(!aberta),
          "aria-expanded": aberta,
        },
        h(
          "div",
          { style: { minWidth: 0 } },
          h("div", { style: S2.cliNome }, c.cliente.nome),
          h(
            "div",
            { style: S2.cliSub },
            c.abertas.length
              ? `${plural(c.abertas.length, "peça em aberto", "peças em aberto")}, última live ${diaMes(c.ultima)}`
              : `última compra ${diaMes(c.ultima)}`,
            c.brindeCentavos ? `, brinde de ${brlCentavos(c.brindeCentavos)}` : "",
          ),
        ),
        h(
          "div",
          { style: { ...S2.preco, color: c.faltaCentavos > 0 ? t.ink : t.green } },
          c.faltaCentavos > 0 ? brlCentavos(c.faltaCentavos) : "R$ 0,00",
        ),
      ),
      h(ChipStatus, { cor: status.cor }, status.txt),
      aberta &&
        h(
          "div",
          { style: { marginTop: 10 } },
          c.abertas.map((v) =>
            h(
              "div",
              { key: v.id, style: { ...E.linha, fontSize: 14 } },
              h("span", null, v.peca, " ", h("span", { style: { color: t.inkFaint } }, "· live ", diaMes(v.data))),
              h("span", null, brl(Number(v.valor))),
            ),
          ),
          h(
            "div",
            { style: E.acoes },
            whats &&
              c.faltaCentavos > 0 &&
              h(
                "a",
                { style: E.botaoPequeno, href: whats, target: "_blank", rel: "noopener noreferrer" },
                "Cobrar no WhatsApp",
              ),
            !c.linkAberto &&
              c.faltaCentavos > 0 &&
              h("button", { style: E.botaoPequeno, onClick: () => onCriarLink(c.cliente) }, "Criar link de frete"),
            c.abertas.length > 0 &&
              (confirmando
                ? h(BotaoAcao, {
                    estilo: E.botaoForte,
                    ocupado,
                    rotulo: `Confirmar: ${plural(c.abertas.length, "peça paga", "peças pagas")}`,
                    rotuloOcupado: "Salvando…",
                    onClick: marcar,
                  })
                : h(
                    "button",
                    { style: E.botaoPequeno, onClick: () => setConfirmando(true) },
                    "Ela pagou por fora (Pix direto)",
                  )),
          ),
        ),
    );
  }
  function Pagamentos({ dados, fretes, carregouDados, config, onCriarLink, onMarcarPagas, onFlash }) {
    const [filtro, setFiltro] = useState("falta");
    const [busca, setBusca] = useState("");
    const todas = useMemo(
      () =>
        situacaoDasClientes(dados, fretes).sort(
          (a, b) => b.faltaCentavos - a.faltaCentavos || b.ultima.localeCompare(a.ultima),
        ),
      [dados, fretes],
    );
    const contagem = Object.fromEntries(FILTROS_PAGAMENTO.map(([id, , fn2]) => [id, todas.filter(fn2).length]));
    const q = norm(busca);
    const fn = FILTROS_PAGAMENTO.find((x) => x[0] === filtro)[2];
    const visiveis = todas.filter(fn).filter((c) => !q || norm(c.cliente.nome).includes(q));
    const totalFalta = todas.reduce((x, c) => x + Math.max(0, c.faltaCentavos), 0);
    return h(
      "div",
      null,
      h(
        "p",
        { style: { ...E.subtitulo, padding: "0 20px" } },
        carregouDados
          ? `${brlCentavos(totalFalta)} em peças esperando pagamento, de ${plural(contagem.falta, "cliente", "clientes")}.`
          : "Carregando as vendas…",
      ),
      h(
        "div",
        { style: S2.chips, role: "tablist", "aria-label": "Situação" },
        FILTROS_PAGAMENTO.map(([id, nome]) =>
          h(
            "button",
            {
              key: id,
              style: { ...S2.chip, ...(filtro === id ? S2.chipOn : {}) },
              onClick: () => setFiltro(id),
              "aria-pressed": filtro === id,
            },
            nome,
            " ",
            contagem[id] ? `· ${contagem[id]}` : "",
          ),
        ),
      ),
      h(
        "div",
        { style: S2.list },
        todas.length > 6 &&
          h("input", {
            style: { ...S2.input, marginBottom: 12 },
            value: busca,
            onChange: (e) => setBusca(e.target.value),
            placeholder: "Buscar cliente",
            "aria-label": "Buscar cliente nos pagamentos",
          }),
        carregouDados &&
          !visiveis.length &&
          h(
            "div",
            { style: S2.empty },
            h("p", { style: S2.emptyTitle }, filtro === "falta" ? "Ninguém devendo" : "Ninguém aqui"),
            h(
              "p",
              { style: S2.emptyTxt },
              filtro === "falta"
                ? "Todas as peças lançadas nas lives já estão pagas."
                : "Nenhuma cliente nesta situação agora.",
            ),
          ),
        visiveis.map((c) =>
          h(LinhaDaCliente, {
            key: c.id,
            c,
            site: config.siteUrl || location.origin,
            onCriarLink,
            onMarcarPagas,
            onFlash,
          }),
        ),
      ),
    );
  }
  function baixarCsv(texto, nome) {
    const url = URL.createObjectURL(new Blob(["\uFEFF" + texto], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = nome;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1e3);
  }
  function BarrasDasLives({ lives }) {
    const dados = [...lives].sort((a, b) => a.data.localeCompare(b.data));
    const max = Math.max(1, ...dados.map((l) => l.total));
    const larg = Math.max(dados.length * 64, 320);
    const alt = 190;
    const base = 150;
    return h(
      "div",
      { style: { overflowX: "auto", marginTop: 6 } },
      h(
        "svg",
        { viewBox: `0 0 ${larg} ${alt}`, width: larg, height: alt, role: "img", "aria-label": "Vendas por live" },
        [0.25, 0.5, 0.75, 1].map((q) =>
          h("line", {
            key: q,
            x1: "0",
            x2: larg,
            y1: base - q * 120,
            y2: base - q * 120,
            stroke: t.line,
            strokeWidth: "1",
          }),
        ),
        dados.map((l, i) => {
          const x = i * 64 + 14;
          const hTotal = (l.total / max) * 120;
          const hPago = ((l.total - l.aberto) / max) * 120;
          return h(
            "g",
            { key: l.data },
            h(
              "title",
              null,
              `Live ${diaMes(l.data)}: ${brlCentavos(l.total)} (${brlCentavos(l.total - l.aberto)} pago)`,
            ),
            h("rect", {
              x,
              y: base - hTotal,
              width: "36",
              height: hTotal,
              rx: "6",
              fill: t.roseSoft,
              stroke: t.gold,
              strokeWidth: "1",
            }),
            hPago > 0 && h("rect", { x, y: base - hPago, width: "36", height: hPago, rx: "6", fill: t.gold }),
            h(
              "text",
              { x: x + 18, y: base - hTotal - 7, textAnchor: "middle", fontSize: "11", fill: t.inkSoft },
              Math.round(l.total / 100),
            ),
            h("text", { x: x + 18, y: base + 18, textAnchor: "middle", fontSize: "12", fill: t.ink }, diaMes(l.data)),
            h(
              "text",
              { x: x + 18, y: base + 33, textAnchor: "middle", fontSize: "10.5", fill: t.inkFaint },
              l.pecas,
              " pç",
            ),
          );
        }),
      ),
      h(
        "div",
        { style: { display: "flex", gap: 16, fontSize: 12.5, color: t.inkSoft, marginTop: 2 } },
        h(
          "span",
          null,
          h("span", {
            style: {
              display: "inline-block",
              width: 10,
              height: 10,
              borderRadius: 3,
              background: t.gold,
              marginRight: 6,
            },
          }),
          "pago",
        ),
        h(
          "span",
          null,
          h("span", {
            style: {
              display: "inline-block",
              width: 10,
              height: 10,
              borderRadius: 3,
              background: t.roseSoft,
              border: `1px solid ${t.gold}`,
              marginRight: 6,
            },
          }),
          "falta pagar (valores em R$)",
        ),
      ),
    );
  }
  function Anel({ parte, total, rotulo }) {
    const p = total ? Math.min(1, parte / total) : 0;
    const r = 44;
    const c = 2 * Math.PI * r;
    return h(
      "svg",
      { viewBox: "0 0 110 110", width: "110", height: "110", role: "img", "aria-label": rotulo },
      h("circle", { cx: "55", cy: "55", r, fill: "none", stroke: t.roseSoft, strokeWidth: "12" }),
      h("circle", {
        cx: "55",
        cy: "55",
        r,
        fill: "none",
        stroke: t.gold,
        strokeWidth: "12",
        strokeLinecap: "round",
        strokeDasharray: `${c * p} ${c}`,
        transform: "rotate(-90 55 55)",
      }),
      h(
        "text",
        {
          x: "55",
          y: "61",
          textAnchor: "middle",
          fontSize: "20",
          fontWeight: "600",
          fill: t.ink,
          style: { fontFamily: display },
        },
        Math.round(p * 100),
        "%",
      ),
    );
  }
  function BarraHorizontal({ nome, valor, max, detalhe }) {
    return h(
      "div",
      { style: { padding: "8px 0" } },
      h(
        "div",
        { style: { display: "flex", justifyContent: "space-between", fontSize: 14.5, gap: 10 } },
        h("span", { style: { overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" } }, nome),
        h("span", { style: { color: t.inkSoft, whiteSpace: "nowrap" } }, detalhe),
      ),
      h(
        "div",
        { style: { height: 8, background: t.roseSoft, borderRadius: 4, marginTop: 6 } },
        h("div", {
          style: {
            height: 8,
            width: `${Math.max(3, (valor / Math.max(1, max)) * 100)}%`,
            background: t.gold,
            borderRadius: 4,
          },
        }),
      ),
    );
  }
  function Variacao({ atual, anterior }) {
    if (!anterior) return h("span", { style: { color: t.inkFaint } }, "sem mês anterior para comparar");
    const v = Math.round(((atual - anterior) / anterior) * 100);
    return h(
      "span",
      { style: { color: v >= 0 ? t.green : t.red } },
      `${v >= 0 ? "▲" : "▼"} ${Math.abs(v)}% em relação ao mês anterior`,
    );
  }
  var cartao = {
    background: t.surface,
    border: `1px solid ${t.line}`,
    borderRadius: 18,
    padding: "16px 18px",
    marginTop: 14,
  };
  function Relatorios({ dados, fretes, carregouDados, agora }) {
    const [mes, setMes] = useState(() => new Date(agora - 3 * 36e5).toISOString().slice(0, 7));
    const mesAnterior = (() => {
      const [a2, m2] = mes.split("-").map(Number);
      return new Date(Date.UTC(a2, m2 - 2, 1)).toISOString().slice(0, 7);
    })();
    const andar = (n) => {
      const [a2, m2] = mes.split("-").map(Number);
      setMes(new Date(Date.UTC(a2, m2 - 1 + n, 1)).toISOString().slice(0, 7));
    };
    const r = useMemo(() => {
      const pecasDe = (mm) =>
        (dados.vendas || []).filter((v) => v.data && v.data.startsWith(mm) && !v.brinde && Number(v.valor) > 0);
      const vendas = (dados.vendas || []).filter((v) => v.data && v.data.startsWith(mes));
      const pecas = pecasDe(mes);
      const vendido = pecas.reduce((x, v) => x + centavos(v.valor), 0);
      const vendidoAntes = pecasDe(mesAnterior).reduce((x, v) => x + centavos(v.valor), 0);
      const recebido = pecas.filter((v) => v.pago).reduce((x, v) => x + centavos(v.valor), 0);
      const brindes = vendas.filter((v) => v.brinde).reduce((x, v) => x - centavos(v.valor), 0);
      const compradoras = new Set(pecas.map((v) => v.clienteId));
      const clientes = new Map((dados.clientes || []).map((c) => [c.id, c]));
      const novas = (dados.clientes || []).filter(
        (c) => c.criadaEm && c.criadaEm.startsWith(mes) && !c.preExistente,
      ).length;
      const porLive = /* @__PURE__ */ new Map();
      for (const v of pecas) {
        const l = porLive.get(v.data) || {
          data: v.data,
          pecas: 0,
          total: 0,
          aberto: 0,
          clientes: /* @__PURE__ */ new Set(),
        };
        l.pecas += 1;
        l.total += centavos(v.valor);
        if (!v.pago) l.aberto += centavos(v.valor);
        l.clientes.add(v.clienteId);
        porLive.set(v.data, l);
      }
      const porCliente = /* @__PURE__ */ new Map();
      for (const v of pecas) {
        const c = porCliente.get(v.clienteId) || { total: 0, n: 0 };
        c.total += centavos(v.valor);
        c.n += 1;
        porCliente.set(v.clienteId, c);
      }
      const top = [...porCliente.entries()]
        .sort((a, b) => b[1].total - a[1].total)
        .slice(0, 6)
        .map(([id, c]) => ({ nome: (clientes.get(id) || {}).nome || "(apagada)", ...c }));
      const estampas = new Map((dados.estampas || []).map((e) => [e.id, e]));
      const farm = /* @__PURE__ */ new Map();
      for (const v of pecas.filter((x) => x.estampaId)) {
        const e = farm.get(v.estampaId) || {
          nome: (estampas.get(v.estampaId) || {}).nome || "Estampa apagada",
          n: 0,
          total: 0,
        };
        e.n += 1;
        e.total += centavos(v.valor);
        farm.set(v.estampaId, e);
      }
      const doMes = (f) =>
        new Date((f.pagamento && f.pagamento.pagoEm) || f.atualizadoEm || f.criadoEm || 0)
          .toISOString()
          .startsWith(mes);
      const pagos = fretes.filter(
        (f) => ["pago", "etiqueta", "postado", "entregue", "quitado"].includes(f.status) && doMes(f),
      );
      return {
        vendas,
        vendido,
        vendidoAntes,
        recebido,
        brindes,
        compradoras: compradoras.size,
        novas,
        pecas: pecas.length,
        ticket: compradoras.size ? Math.round(vendido / compradoras.size) : 0,
        lives: [...porLive.values()].sort((a, b) => b.data.localeCompare(a.data)),
        top,
        farm: [...farm.values()].sort((a, b) => b.n - a.n),
        pagos: pagos.filter((f) => f.tipo !== "pecas").length,
        freteCobrado: pagos.reduce((x, f) => x + ((f.servico && f.servico.precoCentavos) || 0), 0),
        online: pagos.reduce((x, f) => x + ((f.pagamento && f.pagamento.valorCentavos) || 0), 0),
      };
    }, [dados, fretes, mes]);
    const [ano, m] = mes.split("-");
    const nomeDoMes = MESES[Number(m) - 1];
    const nomeMes = `${nomeDoMes[0].toUpperCase()}${nomeDoMes.slice(1)} de ${ano}`;
    const atual = mes >= new Date(agora - 3 * 36e5).toISOString().slice(0, 7);
    return h(
      "div",
      { style: E.pagina },
      h(
        "div",
        { style: { display: "flex", alignItems: "center", gap: 12, marginTop: 4 } },
        h(
          "button",
          {
            style: { ...E.botaoPequeno, padding: "6px 12px", fontSize: 18 },
            onClick: () => andar(-1),
            "aria-label": "Mês anterior",
          },
          "‹",
        ),
        h(
          "span",
          { style: { fontFamily: display, fontWeight: 600, fontSize: 26, flex: 1, textAlign: "center" } },
          nomeMes,
        ),
        h(
          "button",
          {
            style: { ...E.botaoPequeno, padding: "6px 12px", fontSize: 18, opacity: atual ? 0.3 : 1 },
            disabled: atual,
            onClick: () => andar(1),
            "aria-label": "Próximo mês",
          },
          "›",
        ),
      ),
      !carregouDados
        ? h("p", { style: E.subtitulo }, "Carregando as vendas…")
        : !r.pecas
          ? h(
              "div",
              { style: { ...cartao, textAlign: "center", padding: "36px 18px" } },
              h("p", { style: S2.emptyTitle }, "Nenhuma venda em ", MESES[Number(m) - 1]),
              h("p", { style: S2.emptyTxt }, "As peças lançadas nas lives deste mês aparecem aqui."),
            )
          : h(
              Fragment,
              null,
              h(
                "div",
                {
                  style: {
                    ...cartao,
                    display: "flex",
                    alignItems: "center",
                    gap: 20,
                    flexWrap: "wrap",
                    background: t.ink,
                    borderColor: t.ink,
                    color: "#FFFEFB",
                  },
                },
                h(
                  "div",
                  { style: { flex: "1 1 220px" } },
                  h("div", { style: { fontSize: 14, opacity: 0.75 } }, "Vendido no mês"),
                  h(
                    "div",
                    {
                      style: { fontFamily: display, fontWeight: 600, fontSize: 46, lineHeight: 1.05, color: "#E2BE84" },
                    },
                    brlCentavos(r.vendido),
                  ),
                  h(
                    "div",
                    {
                      style: {
                        fontSize: 13.5,
                        marginTop: 4,
                        background: "#FFFEFB",
                        display: "inline-block",
                        padding: "3px 9px",
                        borderRadius: 8,
                      },
                    },
                    h(Variacao, { atual: r.vendido, anterior: r.vendidoAntes }),
                  ),
                ),
                h(
                  "div",
                  {
                    style: { display: "grid", gridTemplateColumns: "repeat(3, auto)", gap: "6px 24px", fontSize: 13.5 },
                  },
                  [
                    [r.pecas, "peças"],
                    [r.lives.length, r.lives.length === 1 ? "live" : "lives"],
                    [r.compradoras, "clientes"],
                  ].map(([n, rot]) =>
                    h(
                      "div",
                      { key: rot },
                      h("div", { style: { fontFamily: display, fontWeight: 600, fontSize: 30, lineHeight: 1 } }, n),
                      h("div", { style: { opacity: 0.75 } }, rot),
                    ),
                  ),
                ),
              ),
              h(
                "div",
                { style: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 14 } },
                h(
                  "div",
                  { style: { ...cartao, display: "flex", alignItems: "center", gap: 16 } },
                  h(Anel, { parte: r.recebido, total: r.vendido, rotulo: "Parte já paga" }),
                  h(
                    "div",
                    null,
                    h("div", { style: { fontSize: 13.5, color: t.inkSoft } }, "Já pago"),
                    h(
                      "div",
                      { style: { fontFamily: display, fontWeight: 600, fontSize: 26 } },
                      brlCentavos(r.recebido),
                    ),
                    h(
                      "div",
                      { style: { fontSize: 13, color: r.vendido - r.recebido ? t.amber : t.green } },
                      "falta ",
                      brlCentavos(r.vendido - r.recebido),
                    ),
                  ),
                ),
                h(
                  "div",
                  { style: cartao },
                  h("div", { style: { fontSize: 13.5, color: t.inkSoft } }, "Gasto médio por cliente"),
                  h("div", { style: { fontFamily: display, fontWeight: 600, fontSize: 26 } }, brlCentavos(r.ticket)),
                  h(
                    "div",
                    { style: { fontSize: 13, color: t.inkSoft } },
                    plural(r.novas, "cliente nova", "clientes novas"),
                    " no mês",
                  ),
                  h(
                    "div",
                    { style: { fontSize: 13, color: t.inkSoft } },
                    r.brindes ? `${brlCentavos(r.brindes)} em brindes` : "nenhum brinde",
                  ),
                ),
                h(
                  "div",
                  { style: cartao },
                  h("div", { style: { fontSize: 13.5, color: t.inkSoft } }, "Pago pelo site"),
                  h("div", { style: { fontFamily: display, fontWeight: 600, fontSize: 26 } }, brlCentavos(r.online)),
                  h(
                    "div",
                    { style: { fontSize: 13, color: t.inkSoft } },
                    plural(r.pagos, "pacote", "pacotes"),
                    ", ",
                    brlCentavos(r.freteCobrado),
                    " de frete",
                  ),
                ),
              ),
              h(
                "div",
                { style: cartao },
                h("h2", { style: { ...E.secao, margin: "0 0 4px" } }, "Vendas por live"),
                h(BarrasDasLives, { lives: r.lives }),
              ),
              h(
                "div",
                { style: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 14 } },
                h(
                  "div",
                  { style: cartao },
                  h("h2", { style: { ...E.secao, margin: "0 0 4px" } }, "Quem mais comprou"),
                  r.top.map((c, i) =>
                    h(BarraHorizontal, {
                      key: i,
                      nome: `${i + 1}. ${c.nome}`,
                      valor: c.total,
                      max: r.top[0].total,
                      detalhe: `${brlCentavos(c.total)} · ${plural(c.n, "peça", "peças")}`,
                    }),
                  ),
                ),
                r.farm.length > 0 &&
                  h(
                    "div",
                    { style: cartao },
                    h("h2", { style: { ...E.secao, margin: "0 0 4px" } }, "Farm: estampas vendidas"),
                    r.farm.map((e, i) =>
                      h(BarraHorizontal, {
                        key: i,
                        nome: e.nome,
                        valor: e.n,
                        max: r.farm[0].n,
                        detalhe: `${plural(e.n, "peça", "peças")} · ${brlCentavos(e.total)}`,
                      }),
                    ),
                  ),
              ),
              h(
                "div",
                { style: cartao },
                h("h2", { style: { ...E.secao, margin: "0 0 4px" } }, "Lives do mês"),
                h(
                  "table",
                  { style: E.tabela },
                  h(
                    "thead",
                    null,
                    h(
                      "tr",
                      null,
                      h("th", { style: E.th }, "Live"),
                      h("th", { style: E.th }, "Peças"),
                      h("th", { style: E.th }, "Clientes"),
                      h("th", { style: E.th }, "Total"),
                      h("th", { style: E.th }, "Falta pagar"),
                    ),
                  ),
                  h(
                    "tbody",
                    null,
                    r.lives.map((l) =>
                      h(
                        "tr",
                        { key: l.data },
                        h("td", { style: E.td }, diaMes(l.data)),
                        h("td", { style: E.td }, l.pecas),
                        h("td", { style: E.td }, l.clientes.size),
                        h("td", { style: E.td }, brlCentavos(l.total)),
                        h("td", { style: { ...E.td, color: l.aberto ? t.amber : t.green } }, brlCentavos(l.aberto)),
                      ),
                    ),
                  ),
                ),
                h(
                  "button",
                  {
                    style: { ...S2.ctaGhost, marginTop: 16 },
                    onClick: () => baixarCsv(csvVendas(r.vendas, dados.clientes || []), `vendas-${mes}.csv`),
                  },
                  "Baixar a planilha de ",
                  MESES[Number(m) - 1],
                ),
              ),
            ),
      h("div", { style: { height: 40 } }),
    );
  }

  // app/fretes/ajustes.jsx
  var mascaraCep = (v) => {
    const d = soDigitos(v).slice(0, 8);
    return d.length > 5 ? `${d.slice(0, 5)}-${d.slice(5)}` : d;
  };
  var paraCampo = (n) => String(n === void 0 || n === null ? "" : n).replace(".", ",");
  var HORAS_PIX = [
    [60, "1 hora"],
    [360, "6 horas"],
    [720, "12 horas"],
    [1440, "24 horas (recomendado)"],
    [2880, "2 dias"],
    [4320, "3 dias"],
  ];
  var SITE_OK =
    /^(https:\/\/[A-Za-z0-9.-]+|http:\/\/(localhost|127\.0\.0\.1|192\.168\.\d{1,3}\.\d{1,3}|10\.\d{1,3}\.\d{1,3}\.\d{1,3}|172\.(1[6-9]|2\d|3[01])\.\d{1,3}\.\d{1,3}))(:\d+)?$/;
  var DIAS_DA_SEMANA = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];
  var AGENDA_PADRAO = {
    abertura: { dia: 3, hora: "15:00" },
    fechamento: { dia: 1, hora: "12:00" },
    divulgacao: { dia: 2, hora: "21:00" },
    pagamento: { dia: 3, hora: "12:00" },
    coleta: { dia: 3, hora: "14:00" },
  };
  function Campo({ rotulo, ajuda, children }) {
    return h(
      Fragment,
      null,
      h("label", { style: S2.label }, rotulo),
      children,
      ajuda && h("p", { style: S2.ajuda }, ajuda),
    );
  }
  function Interruptor({ ligado, onMudar, titulo, ajuda }) {
    return h(
      "button",
      {
        style: {
          display: "flex",
          gap: 11,
          alignItems: "flex-start",
          width: "100%",
          background: "none",
          border: "none",
          padding: "16px 0 0",
          fontSize: 15,
          color: t.ink,
          textAlign: "left",
          fontFamily: "inherit",
        },
        onClick: () => onMudar(!ligado),
        role: "switch",
        "aria-checked": ligado,
      },
      h(
        "span",
        {
          style: {
            width: 22,
            height: 22,
            borderRadius: 6,
            border: `1.5px solid ${ligado ? t.rose : t.line}`,
            background: ligado ? t.rose : t.surface,
            color: "#fff",
            fontSize: 13,
            lineHeight: "20px",
            textAlign: "center",
            flexShrink: 0,
          },
        },
        ligado ? "✓" : "",
      ),
      h(
        "span",
        null,
        titulo,
        ajuda &&
          h(
            "span",
            { style: { display: "block", fontSize: 13, color: t.inkSoft, marginTop: 3, lineHeight: 1.4 } },
            ajuda,
          ),
      ),
    );
  }
  function SheetAjustes({ config, onClose, onFlash, onSalvo, aoPerderLogin }) {
    const [d, setD] = useState(() => ({
      origemCep: mascaraCep(config.origemCep),
      caixas: config.caixas.map((c) => ({
        id: c.id,
        nome: c.nome,
        altura: paraCampo(c.altura),
        largura: paraCampo(c.largura),
        comprimento: paraCampo(c.comprimento),
      })),
      transportadoras: config.transportadoras.join(", "),
      mostrarOutras: !!config.mostrarOutras,
      pixMin: config.pixValidadeMin,
      provedorPagamento: config.provedorPagamento === "mercadopago" ? "mercadopago" : "asaas",
      formaPagamento: config.formaPagamento === "pix" ? "pix" : "checkout",
      parcelasMax: String(config.parcelasMax || 3),
      parcelasAPartirDe: paraCampo(config.parcelasAPartirDe === void 0 ? 120 : config.parcelasAPartirDe),
      siteUrl: config.siteUrl || "",
      etiquetaPublica: config.etiquetaPublica !== false,
      naoComercial: config.naoComercial !== false,
      valorDeclaradoPadrao: paraCampo(config.valorDeclaradoPadrao),
      conteudoPadrao: config.conteudoPadrao || "",
      remetente: { ...config.remetente },
      mensagemLink: config.mensagemLink || MENSAGEM_LINK_PADRAO,
      central: {
        ativa: !config.central || config.central.ativa !== false,
        caixaId: (config.central && config.central.caixaId) || "",
        pesoBaseKg: paraCampo(config.central ? config.central.pesoBaseKg : 0.2),
        pesoPorPecaKg: paraCampo(config.central ? config.central.pesoPorPecaKg : 0.3),
        emailDe: (config.central && config.central.emailDe) || "",
        instagram: (config.central && config.central.instagram) || "",
        listaSemanal: !!(config.central && config.central.listaSemanal),
        agenda: { ...AGENDA_PADRAO, ...((config.central && config.central.agenda) || {}) },
      },
    }));
    const [erro, setErro] = useState("");
    const [salvando, setSalvando] = useState(false);
    const mudarCentral = (campo, valor) => {
      setD((x) => ({ ...x, central: { ...x.central, [campo]: valor } }));
      setErro("");
    };
    const mudar = (campo, valor) => {
      setD((x) => ({ ...x, [campo]: valor }));
      setErro("");
    };
    const mudarRem = (campo, valor) => {
      setD((x) => ({ ...x, remetente: { ...x.remetente, [campo]: valor } }));
      setErro("");
    };
    const mudarCaixa = (i, campo, valor) => {
      setD((x) => ({ ...x, caixas: x.caixas.map((c, k) => (k === i ? { ...c, [campo]: valor } : c)) }));
      setErro("");
    };
    const novaCaixa = () => {
      setD((x) => ({
        ...x,
        caixas: [
          ...x.caixas,
          {
            id: `c${Date.now().toString(36)}`,
            nome: `Caixa ${x.caixas.length + 1}`,
            altura: "",
            largura: "",
            comprimento: "",
          },
        ],
      }));
    };
    const tirarCaixa = (i) => {
      setD((x) => (x.caixas.length <= 1 ? x : { ...x, caixas: x.caixas.filter((_, k) => k !== i) }));
    };
    const opcoesPix = HORAS_PIX.some((h2) => h2[0] === d.pixMin)
      ? HORAS_PIX
      : [...HORAS_PIX, [d.pixMin, `${Math.round(d.pixMin / 60)} horas`]].sort((a, b) => a[0] - b[0]);
    const faltaParaEtiqueta = [
      ["nome", "nome"],
      ["telefone", "telefone"],
      ["email", "e-mail"],
      ["cep", "CEP"],
      ["endereco", "rua"],
      ["numero", "número"],
      ["bairro", "bairro"],
      ["cidade", "cidade"],
      ["uf", "estado"],
    ]
      .filter(([k]) => {
        const v = String(d.remetente[k] || "");
        if (k === "cep") return soDigitos(v).length !== 8;
        if (k === "telefone") return ![10, 11].includes(soDigitos(v).length);
        return !v.trim();
      })
      .map(([, nome]) => nome);
    const salvar = async () => {
      const cep = soDigitos(d.origemCep);
      if (cep && cep.length !== 8) return setErro("O CEP de origem precisa ter 8 números.");
      const caixas = [];
      for (let i = 0; i < d.caixas.length; i += 1) {
        const c = d.caixas[i];
        const altura = lerNumero(c.altura);
        const largura = lerNumero(c.largura);
        const comprimento = lerNumero(c.comprimento);
        const medidasOk = [altura, largura, comprimento].every((n) => Number.isFinite(n) && n >= 0.5 && n <= 105);
        if (!medidasOk) return setErro(`Caixa “${c.nome || i + 1}”: confira as medidas (cada uma entre 0,5 e 105 cm).`);
        caixas.push({ id: c.id, nome: (c.nome || "").trim() || `Caixa ${i + 1}`, altura, largura, comprimento });
      }
      const transportadoras = d.transportadoras
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      if (!transportadoras.length) return setErro("Escreva ao menos uma transportadora (ex.: Correios, Jadlog).");
      const site = d.siteUrl.trim().replace(/\/+$/, "");
      if (site && !SITE_OK.test(site))
        return setErro(
          "O endereço do site deve começar com https:// e não ter nada depois do nome (ex.: https://delas-fretes.seu-usuario.workers.dev). Só para teste no seu computador vale http://localhost:8787.",
        );
      const declarado = lerNumero(d.valorDeclaradoPadrao);
      if (!Number.isFinite(declarado) || declarado < 1 || declarado > 1e4)
        return setErro("O valor declarado padrão deve ficar entre R$ 1 e R$ 10.000.");
      const pesoBase = lerNumero(d.central.pesoBaseKg);
      const pesoPeca = lerNumero(d.central.pesoPorPecaKg);
      if (!Number.isFinite(pesoBase) || pesoBase < 0 || pesoBase > 30)
        return setErro("Área das clientes: o peso da caixa vazia vai de 0 a 30 kg.");
      if (!Number.isFinite(pesoPeca) || pesoPeca < 0.01 || pesoPeca > 30)
        return setErro("Área das clientes: o peso por peça vai de 0,01 a 30 kg.");
      const emailDe = d.central.emailDe.trim();
      if (
        emailDe &&
        !/^(?:[^<>@\r\n"]{1,60} <[^\s@<>]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}>|[^\s@<>]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,})$/.test(
          emailDe,
        )
      ) {
        return setErro(
          "Área das clientes: o remetente do e-mail fica assim: Delas pra Elas <acesso@seudominio.com.br>",
        );
      }
      const r = d.remetente;
      const uf = String(r.uf || "")
        .toUpperCase()
        .replace(/[^A-Z]/g, "")
        .slice(0, 2);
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
        conteudoPadrao: d.conteudoPadrao.trim() || "Roupas",
        remetente: {
          nome: (r.nome || "").trim(),
          telefone: soDigitos(r.telefone),
          email: (r.email || "").trim(),
          cep: soDigitos(r.cep),
          endereco: (r.endereco || "").trim(),
          numero: (r.numero || "").trim(),
          complemento: (r.complemento || "").trim(),
          bairro: (r.bairro || "").trim(),
          cidade: (r.cidade || "").trim(),
          uf,
        },
        mensagemLink: d.mensagemLink.trim() || MENSAGEM_LINK_PADRAO,
        central: {
          ...(config.central || {}),
          listaSemanal: d.central.listaSemanal,
          agenda: d.central.agenda,
          ativa: d.central.ativa,
          caixaId: d.central.caixaId,
          pesoBaseKg: pesoBase,
          pesoPorPecaKg: pesoPeca,
          emailDe,
          instagram: d.central.instagram.trim(),
        },
      };
      setSalvando(true);
      try {
        onSalvo(await chamar("salvarAjustes", payload));
        onFlash("Ajustes salvos");
        onClose();
      } catch (e) {
        if (e.semLogin) return aoPerderLogin();
        setErro(e.message);
      }
      setSalvando(false);
    };
    return h(
      Folha,
      { titulo: "Ajustes dos fretes", onClose },
      h(
        Campo,
        { rotulo: "CEP de onde você envia", ajuda: "O frete é calculado a partir deste CEP até o CEP da cliente." },
        h("input", {
          style: S2.input,
          inputMode: "numeric",
          placeholder: "00000-000",
          value: d.origemCep,
          onChange: (e) => mudar("origemCep", mascaraCep(e.target.value)),
        }),
      ),
      h(
        "div",
        { style: S2.bloco },
        h("p", { style: S2.blocoTitulo }, "Caixas (medidas fixas)"),
        h(
          "p",
          { style: { ...S2.ajuda, margin: "0 0 8px" } },
          "Na hora de criar o frete você escolhe uma destas e digita só o peso.",
        ),
        d.caixas.map((c, i) =>
          h(
            "div",
            {
              key: c.id,
              style: { borderTop: i ? `1px solid ${t.line}` : "none", paddingTop: i ? 12 : 0, marginTop: i ? 12 : 0 },
            },
            h("input", {
              style: S2.input,
              value: c.nome,
              placeholder: "Nome da caixa",
              onChange: (e) => mudarCaixa(i, "nome", e.target.value),
              "aria-label": `Nome da caixa ${i + 1}`,
            }),
            h(
              "div",
              { style: { display: "flex", gap: 8, marginTop: 8 } },
              [
                ["comprimento", "Comprim. (cm)"],
                ["largura", "Largura (cm)"],
                ["altura", "Altura (cm)"],
              ].map(([campo, rot]) =>
                h(
                  "div",
                  { key: campo, style: { flex: 1, minWidth: 0 } },
                  h("div", { style: { fontSize: 12, color: t.inkSoft, marginBottom: 4 } }, rot),
                  h("input", {
                    style: { ...S2.input, padding: "11px 10px" },
                    inputMode: "decimal",
                    value: c[campo],
                    onChange: (e) => mudarCaixa(i, campo, e.target.value),
                    "aria-label": `${rot} da caixa ${i + 1}`,
                  }),
                ),
              ),
            ),
            d.caixas.length > 1 &&
              h(
                "button",
                { style: { ...S2.linkBtn, color: t.rose, paddingLeft: 0 }, onClick: () => tirarCaixa(i) },
                "Remover esta caixa",
              ),
          ),
        ),
        h("button", { style: { ...S2.ctaGhost, marginTop: 14 }, onClick: novaCaixa }, "Adicionar caixa"),
        h(
          "button",
          {
            style: { ...S2.linkBtn, paddingLeft: 0 },
            onClick: () =>
              setD((x) => ({
                ...x,
                caixas: CAIXAS_PADRAO.map((c) => ({
                  id: c.id,
                  nome: c.nome,
                  altura: paraCampo(c.altura),
                  largura: paraCampo(c.largura),
                  comprimento: paraCampo(c.comprimento),
                })),
              })),
          },
          "Voltar às caixas de exemplo",
        ),
      ),
      h(
        Campo,
        {
          rotulo: "Transportadoras mostradas à cliente",
          ajuda: "Separe por vírgula. Fica só o que você usa; normalmente Correios e Jadlog.",
        },
        h("input", {
          style: S2.input,
          value: d.transportadoras,
          onChange: (e) => mudar("transportadoras", e.target.value),
        }),
      ),
      h(Interruptor, {
        ligado: d.mostrarOutras,
        onMudar: (v) => mudar("mostrarOutras", v),
        titulo: "Mostrar também outras transportadoras",
        ajuda: "Se desligado, só aparecem as de cima.",
      }),
      h(
        Campo,
        {
          rotulo: "Quem recebe o pagamento",
          ajuda:
            "Asaas: a cliente abre a fatura do Asaas e escolhe Pix, cartão de crédito ou débito; as peças podem ir junto com o frete. Mercado Pago: a versão anterior (Pix ou página do Mercado Pago). Links já enviados continuam no provedor em que foram criados.",
        },
        h(
          "div",
          { style: S2.segmento, role: "group", "aria-label": "Quem recebe o pagamento" },
          [
            ["asaas", "Asaas"],
            ["mercadopago", "Mercado Pago"],
          ].map(([v, nome]) =>
            h(
              "button",
              {
                key: v,
                style: { ...S2.segBtn, ...(d.provedorPagamento === v ? S2.segOn : {}) },
                onClick: () => mudar("provedorPagamento", v),
                "aria-pressed": d.provedorPagamento === v,
              },
              nome,
            ),
          ),
        ),
      ),
      d.provedorPagamento === "mercadopago" &&
        h(
          Fragment,
          null,
          h(
            Campo,
            {
              rotulo: "Como a cliente paga",
              ajuda:
                "Página do Mercado Pago: a cliente escolhe Pix, cartão de crédito (à vista ou parcelado) ou débito, e pode pagar as peças junto com o frete. Só Pix: cobra apenas o frete, com o QR Code aqui no link. Links com peças sempre usam a página do Mercado Pago.",
            },
            h(
              "div",
              { style: S2.segmento, role: "group", "aria-label": "Como a cliente paga" },
              [
                ["checkout", "Pix, crédito e débito"],
                ["pix", "Só Pix (só frete)"],
              ].map(([v, nome]) =>
                h(
                  "button",
                  {
                    key: v,
                    style: { ...S2.segBtn, ...(d.formaPagamento === v ? S2.segOn : {}) },
                    onClick: () => mudar("formaPagamento", v),
                    "aria-pressed": d.formaPagamento === v,
                  },
                  nome,
                ),
              ),
            ),
          ),
          h(
            Campo,
            {
              rotulo: "Parcelas no cartão de crédito (até)",
              ajuda:
                "Para parcelar SEM acréscimo para a cliente, ative “parcelamento sem juros” na sua conta do Mercado Pago (você escolhe quantas vezes). Aqui você só limita o máximo que a página oferece.",
            },
            h(
              "select",
              { style: S2.input, value: d.parcelasMax, onChange: (e) => mudar("parcelasMax", e.target.value) },
              [1, 2, 3, 4, 5, 6, 8, 10, 12].map((n) =>
                h("option", { key: n, value: String(n) }, n === 1 ? "Só à vista" : `${n}x`),
              ),
            ),
          ),
          h(
            Campo,
            {
              rotulo: "Parcelar só a partir de (R$)",
              ajuda: "Abaixo desse total do pedido a página oferece apenas pagamento à vista. Exemplo: 120.",
            },
            h("input", {
              style: S2.input,
              inputMode: "decimal",
              value: d.parcelasAPartirDe,
              onChange: (e) => mudar("parcelasAPartirDe", e.target.value),
            }),
          ),
        ),
      d.provedorPagamento === "asaas" &&
        h(
          "p",
          { style: S2.ajuda },
          "No Asaas, as formas de pagamento e o parcelamento no cartão seguem o que estiver habilitado na sua conta do Asaas; esta tela não controla as parcelas. O link vale até o fim do dia do vencimento (o Asaas trabalha com dias).",
        ),
      h(
        Campo,
        {
          rotulo: "Quanto tempo o link de pagamento fica valendo",
          ajuda: "Depois disso a cliente gera outro pagamento pelo mesmo link.",
        },
        h(
          "select",
          { style: S2.input, value: d.pixMin, onChange: (e) => mudar("pixMin", Number(e.target.value)) },
          opcoesPix.map(([min, nome]) => h("option", { key: min, value: min }, nome)),
        ),
      ),
      h(
        Campo,
        {
          rotulo: "Endereço do seu site",
          ajuda:
            "Igual aparece no navegador, começando com https://. Vai nos links da cliente e é por ele que o Asaas (ou o Mercado Pago) avisa quando o pagamento cai.",
        },
        h("input", {
          style: S2.input,
          inputMode: "url",
          autoCapitalize: "none",
          placeholder: "https://delas-fretes.seu-usuario.workers.dev",
          value: d.siteUrl,
          onChange: (e) => mudar("siteUrl", e.target.value),
        }),
      ),
      window.location.protocol === "https:" &&
        d.siteUrl.trim().replace(/\/+$/, "") !== window.location.origin &&
        h(
          "button",
          { style: S2.linkRose, onClick: () => mudar("siteUrl", window.location.origin) },
          "Usar ",
          window.location.origin,
        ),
      h(
        "div",
        { style: S2.bloco },
        h("p", { style: S2.blocoTitulo }, "Quem envia (vai na etiqueta)"),
        h(
          "p",
          { style: { ...S2.ajuda, margin: "0 0 4px" } },
          "O CPF ou CNPJ fica em Conexões, guardado só no servidor.",
        ),
        h("label", { style: { ...S2.label, marginTop: 10 } }, "Nome (ou loja)"),
        h("input", {
          style: S2.input,
          value: d.remetente.nome || "",
          onChange: (e) => mudarRem("nome", e.target.value),
        }),
        h("label", { style: S2.label }, "WhatsApp com DDD"),
        h("input", {
          style: S2.input,
          type: "tel",
          inputMode: "tel",
          value: d.remetente.telefone || "",
          onChange: (e) => mudarRem("telefone", e.target.value),
        }),
        h("label", { style: S2.label }, "E-mail"),
        h("input", {
          style: S2.input,
          type: "email",
          inputMode: "email",
          autoCapitalize: "none",
          value: d.remetente.email || "",
          onChange: (e) => mudarRem("email", e.target.value),
        }),
        h("label", { style: S2.label }, "CEP"),
        h("input", {
          style: S2.input,
          inputMode: "numeric",
          value: d.remetente.cep ? mascaraCep(d.remetente.cep) : "",
          onChange: (e) => mudarRem("cep", mascaraCep(e.target.value)),
        }),
        h("label", { style: S2.label }, "Rua"),
        h("input", {
          style: S2.input,
          value: d.remetente.endereco || "",
          onChange: (e) => mudarRem("endereco", e.target.value),
        }),
        h(
          "div",
          { style: { display: "flex", gap: 8 } },
          h(
            "div",
            { style: { flex: "0 0 34%" } },
            h("label", { style: S2.label }, "Número"),
            h("input", {
              style: S2.input,
              value: d.remetente.numero || "",
              onChange: (e) => mudarRem("numero", e.target.value),
            }),
          ),
          h(
            "div",
            { style: { flex: 1, minWidth: 0 } },
            h("label", { style: S2.label }, "Complemento"),
            h("input", {
              style: S2.input,
              value: d.remetente.complemento || "",
              onChange: (e) => mudarRem("complemento", e.target.value),
            }),
          ),
        ),
        h("label", { style: S2.label }, "Bairro"),
        h("input", {
          style: S2.input,
          value: d.remetente.bairro || "",
          onChange: (e) => mudarRem("bairro", e.target.value),
        }),
        h(
          "div",
          { style: { display: "flex", gap: 8 } },
          h(
            "div",
            { style: { flex: 1, minWidth: 0 } },
            h("label", { style: S2.label }, "Cidade"),
            h("input", {
              style: S2.input,
              value: d.remetente.cidade || "",
              onChange: (e) => mudarRem("cidade", e.target.value),
            }),
          ),
          h(
            "div",
            { style: { flex: "0 0 26%" } },
            h("label", { style: S2.label }, "UF"),
            h("input", {
              style: S2.input,
              maxLength: 2,
              autoCapitalize: "characters",
              value: d.remetente.uf || "",
              onChange: (e) => mudarRem("uf", e.target.value.toUpperCase()),
            }),
          ),
        ),
        faltaParaEtiqueta.length > 0 &&
          h("div", { style: S2.caixaAviso }, "Para gerar etiquetas ainda falta: ", faltaParaEtiqueta.join(", "), "."),
      ),
      h(
        "div",
        { style: S2.bloco },
        h("p", { style: S2.blocoTitulo }, "Padrões do envio"),
        h("label", { style: { ...S2.label, marginTop: 4 } }, "Valor declarado padrão (R$)"),
        h("input", {
          style: S2.input,
          inputMode: "decimal",
          value: d.valorDeclaradoPadrao,
          onChange: (e) => mudar("valorDeclaradoPadrao", e.target.value),
        }),
        h("label", { style: S2.label }, "Conteúdo que aparece na etiqueta"),
        h("input", {
          style: S2.input,
          value: d.conteudoPadrao,
          maxLength: 80,
          onChange: (e) => mudar("conteudoPadrao", e.target.value),
        }),
        h(Interruptor, {
          ligado: d.naoComercial,
          onMudar: (v) => mudar("naoComercial", v),
          titulo: "Enviar como remessa sem nota fiscal",
          ajuda: "Para vendas de pessoa física (brechó). Desligue se você emite nota.",
        }),
        h(Interruptor, {
          ligado: d.etiquetaPublica,
          onMudar: (v) => mudar("etiquetaPublica", v),
          titulo: "Link da etiqueta abre sem entrar no Melhor Envio",
          ajuda: "Facilita imprimir pelo celular. Quem tiver o link consegue ver a etiqueta, então não compartilhe.",
        }),
      ),
      h(
        "div",
        { style: S2.bloco },
        h("p", { style: S2.blocoTitulo }, "Área das clientes (Minha central)"),
        h(
          "p",
          { style: { ...S2.ajuda, margin: "0 0 4px" } },
          "A cliente entra em ",
          (d.siteUrl.trim().replace(/\/+$/, "") || window.location.origin) + "/minha-central",
          " com o e-mail do cadastro, vê as peças das lives e pede o frete sozinha. O login (Google e e-mail) se liga em Conexões.",
        ),
        h(Interruptor, {
          ligado: d.central.ativa,
          onMudar: (v) => mudarCentral("ativa", v),
          titulo: "A cliente pode pedir o frete pela central",
          ajuda: "Desligado: ela só vê as compras e os envios; o link do frete continua saindo por você.",
        }),
        h("label", { style: S2.label }, "Caixa usada quando a cliente pede"),
        h(
          "select",
          { style: S2.input, value: d.central.caixaId, onChange: (e) => mudarCentral("caixaId", e.target.value) },
          h("option", { value: "" }, "A primeira da lista"),
          d.caixas.map((c) => h("option", { key: c.id, value: c.id }, c.nome)),
        ),
        h(
          "div",
          { style: { display: "flex", gap: 10 } },
          h(
            "div",
            { style: { flex: 1 } },
            h("label", { style: S2.label }, "Peso da caixa vazia (kg)"),
            h("input", {
              style: S2.input,
              inputMode: "decimal",
              value: d.central.pesoBaseKg,
              onChange: (e) => mudarCentral("pesoBaseKg", e.target.value),
            }),
          ),
          h(
            "div",
            { style: { flex: 1 } },
            h("label", { style: S2.label }, "Peso por peça (kg)"),
            h("input", {
              style: S2.input,
              inputMode: "decimal",
              value: d.central.pesoPorPecaKg,
              onChange: (e) => mudarCentral("pesoPorPecaKg", e.target.value),
            }),
          ),
        ),
        h("p", { style: S2.ajuda }, "O frete é cotado com caixa vazia + peso por peça × número de peças."),
        h(Interruptor, {
          ligado: d.central.listaSemanal,
          onMudar: (v) => mudarCentral("listaSemanal", v),
          titulo: "Envios por lista da semana",
          ajuda:
            "Os pedidos de envio entram na lista da semana. A cliente só vê a cotação e paga o frete na divulgação; a etiqueta sai sozinha quando ela paga.",
        }),
        d.central.listaSemanal &&
          h(
            Fragment,
            null,
            h(
              "p",
              { style: { ...S2.ajuda, marginTop: 10 } },
              "Agenda de toda semana (horário de Brasília). Dá para mudar as datas de uma semana só em Fretes e postagens.",
            ),
            [
              ["abertura", "Abertura dos pedidos de envio"],
              ["fechamento", "Fechamento da lista"],
              ["divulgacao", "Divulgação das cotações"],
              ["pagamento", "Pagamento do frete até"],
              ["coleta", "Coleta"],
            ].map(([k, rotulo]) =>
              h(
                "div",
                { key: k },
                h("label", { style: S2.label }, rotulo),
                h(
                  "div",
                  { style: { display: "flex", gap: 10 } },
                  h(
                    "select",
                    {
                      style: { ...S2.input, flex: 1 },
                      "aria-label": `${rotulo}: dia`,
                      value: d.central.agenda[k].dia,
                      onChange: (e) =>
                        mudarCentral("agenda", {
                          ...d.central.agenda,
                          [k]: { ...d.central.agenda[k], dia: Number(e.target.value) },
                        }),
                    },
                    DIAS_DA_SEMANA.map((nome, i) => h("option", { key: i, value: i }, nome)),
                  ),
                  h("input", {
                    type: "time",
                    style: { ...S2.input, width: 130 },
                    "aria-label": `${rotulo}: hora`,
                    value: d.central.agenda[k].hora,
                    onChange: (e) =>
                      mudarCentral("agenda", {
                        ...d.central.agenda,
                        [k]: { ...d.central.agenda[k], hora: e.target.value || d.central.agenda[k].hora },
                      }),
                  }),
                ),
              ),
            ),
          ),
        h("label", { style: S2.label }, "Quem assina o e-mail do código de entrada"),
        h("input", {
          style: S2.input,
          autoCapitalize: "none",
          spellCheck: false,
          placeholder: "Delas pra Elas <acesso@seudominio.com.br>",
          value: d.central.emailDe,
          onChange: (e) => mudarCentral("emailDe", e.target.value),
        }),
        h("p", { style: S2.ajuda }, "Precisa ser de um domínio verificado no Resend (Conexões)."),
        h("label", { style: S2.label }, "Instagram da loja"),
        h("input", {
          style: S2.input,
          autoCapitalize: "none",
          spellCheck: false,
          placeholder: "@delasparaelas",
          value: d.central.instagram,
          onChange: (e) => mudarCentral("instagram", e.target.value),
        }),
        h(
          "p",
          { style: S2.ajuda },
          "Quando você avisar que está ao vivo, as clientes ganham um botão “Assistir” que abre este perfil.",
        ),
      ),
      h(
        Campo,
        {
          rotulo: "Mensagem que acompanha o link",
          ajuda: "Use {nome} para o nome da cliente e {link} para o endereço do link.",
        },
        h("textarea", {
          style: { ...S2.textarea, height: 110 },
          value: d.mensagemLink,
          onChange: (e) => mudar("mensagemLink", e.target.value),
        }),
      ),
      h(
        "button",
        { style: { ...S2.linkBtn, paddingLeft: 0 }, onClick: () => mudar("mensagemLink", MENSAGEM_LINK_PADRAO) },
        "Voltar ao texto original",
      ),
      erro && h("p", { style: S2.erro, role: "alert" }, erro),
      h(BotaoAcao, {
        estilo: { ...S2.cta, marginTop: 18 },
        ocupado: salvando,
        rotulo: "Salvar ajustes",
        rotuloOcupado: "Salvando…",
        onClick: salvar,
      }),
    );
  }
  function Selo({ ok, children }) {
    return h(
      "span",
      {
        style: {
          display: "inline-block",
          fontSize: 12,
          padding: "3px 9px",
          borderRadius: 20,
          background: ok ? t.greenSoft : t.amberSoft,
          color: ok ? t.green : t.amber,
        },
      },
      children,
    );
  }
  function SheetConexoes({ config, cred, onClose, onCred, onFlash }) {
    const [status, setStatus] = useState(cred);
    const [erro, setErro] = useState("");
    const [ambiente, setAmbiente] = useState(cred ? cred.melhorEnvio.ambiente : "sandbox");
    const [meToken, setMeToken] = useState("");
    const [meEmail, setMeEmail] = useState(cred ? cred.melhorEnvio.emailContato || "" : "");
    const [mpToken, setMpToken] = useState("");
    const [mpSegredo, setMpSegredo] = useState("");
    const [asChave, setAsChave] = useState("");
    const [asToken, setAsToken] = useState("");
    const [documento, setDocumento] = useState("");
    const [gId, setGId] = useState("");
    const [gSegredo, setGSegredo] = useState("");
    const [resendChave, setResendChave] = useState("");
    const [ocupado, setOcupado] = useState("");
    const [teste, setTeste] = useState(null);
    const resultadoRef = useRef(null);
    useEffect(() => {
      if (teste && resultadoRef.current && resultadoRef.current.scrollIntoView)
        resultadoRef.current.scrollIntoView({ block: "nearest", behavior: "smooth" });
    }, [teste]);
    useEffect(() => {
      if (cred) return;
      chamar("statusCredenciais")
        .then((s) => {
          setStatus(s);
          onCred(s);
          setAmbiente(s.melhorEnvio.ambiente);
          setMeEmail(s.melhorEnvio.emailContato || "");
        })
        .catch((e) => setErro(e.message));
    }, []);
    const webhook = `${(config.siteUrl || window.location.origin).replace(/\/+$/, "")}/api/mp/webhook`;
    const me = status && status.melhorEnvio;
    const mp = status && status.mercadoPago;
    const as = status && status.asaas;
    const webhookAsaas = `${(config.siteUrl || window.location.origin).replace(/\/+$/, "")}/api/asaas/webhook`;
    const origemDoSite = (config.siteUrl || window.location.origin).replace(/\/+$/, "");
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
      const novo = await chamar("salvarCredenciais", entrada);
      setMeToken("");
      setMpToken("");
      setMpSegredo("");
      setAsChave("");
      setAsToken("");
      setDocumento("");
      setGId("");
      setGSegredo("");
      setResendChave("");
      setStatus(novo);
      onCred(novo);
      return novo;
    };
    const rodar = async (qual, fn) => {
      if (ocupado) return;
      setOcupado(qual);
      setErro("");
      try {
        await fn();
      } catch (e) {
        setErro(e.message);
      }
      setOcupado("");
    };
    const salvarETestar = () =>
      rodar("salvar", async () => {
        await salvar();
        setTeste(await chamar("testarConexoes"));
        onFlash("Salvo");
      });
    const soTestar = () =>
      rodar("testar", async () => {
        setTeste(await chamar("testarConexoes"));
      });
    const remover = (chave, aviso) =>
      rodar("remover", async () => {
        const novo = await chamar("salvarCredenciais", { remover: [chave] });
        setStatus(novo);
        onCred(novo);
        setTeste(null);
        onFlash(aviso);
      });
    const venceLogo = me && me.expiraEm && me.expiraEm - Date.now() < 7 * 864e5;
    return h(
      Folha,
      { titulo: "Conexões", onClose },
      h(
        "p",
        { style: { ...S2.subtitulo, lineHeight: 1.5 } },
        "Aqui você liga o Melhor Envio (frete e etiqueta) e o Asaas ou o Mercado Pago (recebimento do pagamento). Os códigos ficam guardados só no servidor: depois de salvar, eles não voltam para a tela.",
      ),
      !status && !erro && h("p", { style: S2.ajuda }, "Carregando…"),
      h(
        "div",
        { style: S2.bloco },
        h("p", { style: S2.blocoTitulo }, "Melhor Envio"),
        me &&
          h(
            "div",
            { style: { marginBottom: 6 } },
            h(Selo, { ok: me.configurado }, me.configurado ? `Token salvo ${me.final}` : "Sem token"),
            " ",
            me.expiraEm && h(Selo, { ok: !venceLogo }, "vence em ", new Date(me.expiraEm).toLocaleDateString("pt-BR")),
          ),
        venceLogo &&
          h("div", { style: S2.caixaAviso }, "O token está perto de vencer. Gere outro no Melhor Envio e cole aqui."),
        me &&
          me.escoposFaltando &&
          me.escoposFaltando.length > 0 &&
          h(
            "div",
            { style: S2.caixaErro },
            "Faltam permissões neste token: ",
            h("strong", null, me.escoposFaltando.join(", ")),
            ". Gere um token novo marcando todas.",
          ),
        h("label", { style: { ...S2.label, marginTop: 10 } }, "Ambiente"),
        h(
          "div",
          { style: S2.segmento, role: "group", "aria-label": "Ambiente do Melhor Envio" },
          [
            ["sandbox", "Teste (sandbox)"],
            ["producao", "Produção (valendo)"],
          ].map(([v, nome]) =>
            h(
              "button",
              {
                key: v,
                style: { ...S2.segBtn, ...(ambiente === v ? S2.segOn : {}) },
                onClick: () => setAmbiente(v),
                "aria-pressed": ambiente === v,
              },
              nome,
            ),
          ),
        ),
        h(
          "p",
          { style: S2.ajuda },
          "Comece no teste: o token do teste só funciona no teste e o de produção só na produção.",
        ),
        h(
          "label",
          { style: S2.label },
          "Token de acesso ",
          me && me.configurado ? "(deixe vazio para manter o atual)" : "",
        ),
        h("textarea", {
          style: { ...S2.textarea, height: 84, fontFamily: "ui-monospace, Menlo, monospace", fontSize: 12 },
          value: meToken,
          onChange: (e) => setMeToken(e.target.value),
          autoComplete: "off",
          autoCorrect: "off",
          autoCapitalize: "none",
          spellCheck: false,
          placeholder: "Cole o token inteiro",
        }),
        h("label", { style: S2.label }, "E-mail de contato do aplicativo"),
        h("input", {
          style: S2.input,
          type: "email",
          inputMode: "email",
          autoCapitalize: "none",
          value: meEmail,
          onChange: (e) => setMeEmail(e.target.value),
          placeholder: "o mesmo e-mail do cadastro no Melhor Envio",
        }),
        h(
          "p",
          { style: S2.ajuda },
          "Permissões que o token precisa ter: ",
          status
            ? status.escoposNecessarios.join(", ")
            : "shipping-calculate, cart-read, cart-write, shipping-checkout, shipping-generate, shipping-print, shipping-tracking, orders-read",
          ". Para gerar etiqueta, ainda é preciso ter saldo na carteira do Melhor Envio.",
        ),
        me &&
          me.configurado &&
          h(
            "button",
            {
              style: { ...S2.linkBtn, paddingLeft: 0, color: t.rose },
              onClick: () => remover("melhorEnvioToken", "Token do Melhor Envio removido"),
            },
            "Remover o token salvo",
          ),
      ),
      h(
        "div",
        { style: S2.bloco },
        h("p", { style: S2.blocoTitulo }, "Asaas (Pix, crédito e débito)"),
        as &&
          h(
            "div",
            { style: { marginBottom: 6 } },
            h(Selo, { ok: as.configurado }, as.configurado ? `Chave salva ${as.final}` : "Sem chave"),
            " ",
            as.configurado &&
              h(Selo, { ok: as.ambiente === "producao" }, as.ambiente === "producao" ? "produção" : "teste (sandbox)"),
            " ",
            h(
              Selo,
              { ok: as.webhookConfigurado },
              as.webhookConfigurado ? "aviso automático ligado" : "sem aviso automático",
            ),
          ),
        as &&
          as.provedorAtivo !== "asaas" &&
          h("div", { style: S2.caixaAviso }, "O Asaas está salvo, mas o provedor ativo em Ajustes é o Mercado Pago."),
        h(
          "label",
          { style: { ...S2.label, marginTop: 10 } },
          "Chave da API ",
          as && as.configurado ? "(deixe vazio para manter a atual)" : "",
        ),
        h("input", {
          style: S2.input,
          type: "password",
          autoComplete: "new-password",
          autoCapitalize: "none",
          spellCheck: false,
          value: asChave,
          onChange: (e) => setAsChave(e.target.value),
          placeholder: "$aact_prod_… ou $aact_hmlg_…",
        }),
        h(
          "p",
          { style: S2.ajuda },
          "No Asaas: Menu do perfil → Integrações → Chaves de API → gerar chave. A chave que começa com $aact_hmlg_ é do teste (sandbox) e a $aact_prod_ é a valendo; o ambiente é reconhecido pela própria chave.",
        ),
        h("label", { style: S2.label }, "Token do aviso automático (webhook)"),
        h("input", {
          style: S2.input,
          type: "password",
          autoComplete: "new-password",
          autoCapitalize: "none",
          spellCheck: false,
          value: asToken,
          onChange: (e) => setAsToken(e.target.value),
          placeholder: "Invente uma frase de 32+ letras e números, sem espaços",
        }),
        h(
          "p",
          { style: S2.ajuda },
          "No Asaas, em Integrações → Webhooks, crie um webhook com este endereço, versão da API v3, e cole nele o mesmo token que você digitou acima. Marque os eventos de cobrança (Pagamento confirmado/recebido, estornado, excluído):",
        ),
        h(LinhaCopiavel, {
          texto: webhookAsaas,
          onCopiado: (ok) => onFlash(ok ? "Endereço copiado" : "Não consegui copiar"),
        }),
        as &&
          as.configurado &&
          h(
            "button",
            {
              style: { ...S2.linkBtn, paddingLeft: 0, color: t.rose },
              onClick: () => remover("asaasChave", "Chave do Asaas removida"),
            },
            "Remover a chave salva",
          ),
        as &&
          as.webhookConfigurado &&
          h(
            "button",
            {
              style: { ...S2.linkBtn, paddingLeft: 0, color: t.rose },
              onClick: () => remover("asaasWebhook", "Token do aviso removido"),
            },
            "Remover o token do aviso",
          ),
      ),
      h(
        "div",
        { style: S2.bloco },
        h("p", { style: S2.blocoTitulo }, "Mercado Pago (alternativa)"),
        mp &&
          h(
            "div",
            { style: { marginBottom: 6 } },
            h(Selo, { ok: mp.configurado }, mp.configurado ? `Credencial salva ${mp.final}` : "Sem credencial"),
            " ",
            mp.configurado && h(Selo, { ok: mp.producao }, mp.producao ? "produção" : "teste"),
            " ",
            h(
              Selo,
              { ok: mp.webhookConfigurado },
              mp.webhookConfigurado ? "aviso automático ligado" : "sem aviso automático",
            ),
          ),
        h(
          "label",
          { style: { ...S2.label, marginTop: 10 } },
          "Access Token ",
          mp && mp.configurado ? "(deixe vazio para manter o atual)" : "",
        ),
        h("input", {
          style: S2.input,
          type: "password",
          autoComplete: "new-password",
          autoCapitalize: "none",
          spellCheck: false,
          value: mpToken,
          onChange: (e) => setMpToken(e.target.value),
          placeholder: "APP_USR-…",
        }),
        h(
          "p",
          { style: S2.ajuda },
          "Fica em Mercado Pago → Suas integrações → sua aplicação → Credenciais de produção. Sua conta precisa ter uma chave Pix cadastrada.",
        ),
        h("label", { style: S2.label }, "Assinatura secreta do aviso (webhook)"),
        h("input", {
          style: S2.input,
          type: "password",
          autoComplete: "new-password",
          autoCapitalize: "none",
          spellCheck: false,
          value: mpSegredo,
          onChange: (e) => setMpSegredo(e.target.value),
          placeholder: "Cole aqui a assinatura secreta",
        }),
        h(
          "p",
          { style: S2.ajuda },
          "No Mercado Pago, em Webhooks, coloque este endereço na URL de produção e marque o evento “Pagamentos”. Depois copie a assinatura secreta que ele mostrar:",
        ),
        h(LinhaCopiavel, {
          texto: webhook,
          onCopiado: (ok) => onFlash(ok ? "Endereço copiado" : "Não consegui copiar"),
        }),
        !config.siteUrl &&
          h(
            "p",
            { style: S2.ajuda },
            "Dica: preencha “Endereço do seu site” em Ajustes para este endereço ficar definitivo.",
          ),
        mp &&
          mp.webhookConfigurado &&
          h(
            "button",
            {
              style: { ...S2.linkBtn, paddingLeft: 0, color: t.rose },
              onClick: () => remover("mercadoPagoWebhook", "Assinatura removida"),
            },
            "Remover a assinatura salva",
          ),
      ),
      h(
        "div",
        { style: S2.bloco },
        h("p", { style: S2.blocoTitulo }, "Entrada das clientes com Google"),
        gg && h(Selo, { ok: gg.configurado }, gg.configurado ? `Ligado (segredo ${gg.segredoFinal})` : "Desligado"),
        h(
          "p",
          { style: S2.ajuda },
          "No Google Cloud Console: APIs e serviços → Credenciais → Criar credenciais → ID do cliente OAuth → Aplicativo da Web. Em “URIs de redirecionamento autorizados”, cole exatamente:",
        ),
        h(LinhaCopiavel, {
          texto: `${origemDoSite}/api/cliente/google/retorno`,
          onCopiado: (ok) => onFlash(ok ? "Endereço copiado" : "Não consegui copiar"),
        }),
        h(
          "p",
          { style: S2.ajuda },
          "Na “Tela de permissão OAuth”, deixe o app como Externo e publicado (em produção), só com o escopo de e-mail.",
        ),
        h(
          "label",
          { style: S2.label },
          "ID do cliente ",
          gg && gg.configurado ? `(atual: ${gg.clientId.slice(0, 14)}…)` : "",
        ),
        h("input", {
          style: S2.input,
          autoCapitalize: "none",
          spellCheck: false,
          value: gId,
          onChange: (e) => setGId(e.target.value),
          placeholder: "….apps.googleusercontent.com",
        }),
        h("label", { style: S2.label }, "Chave secreta do cliente"),
        h("input", {
          style: S2.input,
          type: "password",
          autoComplete: "new-password",
          autoCapitalize: "none",
          spellCheck: false,
          value: gSegredo,
          onChange: (e) => setGSegredo(e.target.value),
          placeholder: "GOCSPX-…",
        }),
        gg &&
          gg.configurado &&
          h(
            "button",
            {
              style: { ...S2.linkBtn, paddingLeft: 0, color: t.rose },
              onClick: () => remover("google", "Entrada com Google desligada"),
            },
            "Desligar a entrada com Google",
          ),
      ),
      h(
        "div",
        { style: S2.bloco },
        h("p", { style: S2.blocoTitulo }, "Código de entrada por e-mail (Resend)"),
        rs &&
          h(
            "div",
            { style: { marginBottom: 6 } },
            h(Selo, { ok: rs.configurado }, rs.configurado ? `Chave salva ${rs.final}` : "Sem chave"),
            " ",
            h(
              Selo,
              { ok: !!rs.remetente },
              rs.remetente ? `assinado por ${rs.remetente}` : "falta o remetente (Ajustes)",
            ),
          ),
        h(
          "p",
          { style: S2.ajuda },
          "Crie a conta em resend.com, adicione e verifique o seu domínio (Domains → Add domain; ele mostra os registros para colar no DNS da Cloudflare) e gere uma chave em API Keys com permissão “Sending access”.",
        ),
        h("label", { style: S2.label }, "Chave da API do Resend"),
        h("input", {
          style: S2.input,
          type: "password",
          autoComplete: "new-password",
          autoCapitalize: "none",
          spellCheck: false,
          value: resendChave,
          onChange: (e) => setResendChave(e.target.value),
          placeholder: "re_…",
        }),
        rs &&
          rs.configurado &&
          h(
            "button",
            {
              style: { ...S2.linkBtn, paddingLeft: 0, color: t.rose },
              onClick: () => remover("resendChave", "Chave do Resend removida"),
            },
            "Remover a chave salva",
          ),
      ),
      h(
        "div",
        { style: S2.bloco },
        h("p", { style: S2.blocoTitulo }, "Quem envia"),
        status &&
          h(
            Selo,
            { ok: status.remetenteDocumentoConfigurado },
            status.remetenteDocumentoConfigurado ? "CPF/CNPJ salvo" : "Falta o CPF/CNPJ",
          ),
        h("label", { style: { ...S2.label, marginTop: 10 } }, "CPF ou CNPJ de quem envia"),
        h("input", {
          style: S2.input,
          inputMode: "numeric",
          autoComplete: "off",
          value: documento,
          onChange: (e) => setDocumento(e.target.value),
          placeholder:
            status && status.remetenteDocumentoConfigurado ? "Já salvo — digite só para trocar" : "Somente números",
        }),
        h(
          "p",
          { style: S2.ajuda },
          "A etiqueta exige o documento de quem envia. Os demais dados (endereço, telefone) ficam em Ajustes.",
        ),
      ),
      teste &&
        h(
          "div",
          { style: { marginTop: 14 }, ref: resultadoRef },
          [
            ["Melhor Envio", teste.melhorEnvio],
            ["Asaas", teste.asaas],
            ["Mercado Pago", teste.mercadoPago],
          ]
            .filter(([, r]) => r)
            .map(([nome, r]) =>
              h(
                "div",
                { key: nome, style: r.ok ? S2.caixaOk : S2.caixaErro },
                h("strong", null, r.ok ? "✓" : "✗", " ", nome, ":"),
                " ",
                r.mensagem,
              ),
            ),
        ),
      erro && h("p", { style: S2.erro, role: "alert" }, erro),
      h(BotaoAcao, {
        estilo: { ...S2.cta, marginTop: 18 },
        ocupado: ocupado === "salvar",
        rotulo: "Salvar e testar",
        rotuloOcupado: "Salvando e testando…",
        onClick: salvarETestar,
      }),
      h(BotaoAcao, {
        estilo: S2.ctaGhost,
        ocupado: ocupado === "testar",
        rotulo: "Só testar o que já está salvo",
        rotuloOcupado: "Testando…",
        onClick: soTestar,
      }),
    );
  }

  // app/fretes/semana.jsx
  var FUSO = 3 * 36e5;
  var dois = (n) => String(n).padStart(2, "0");
  var SEMANA = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];
  function paraCampo2(ms) {
    if (!ms) return "";
    const d = new Date(ms - FUSO);
    return `${d.getUTCFullYear()}-${dois(d.getUTCMonth() + 1)}-${dois(d.getUTCDate())}T${dois(d.getUTCHours())}:${dois(d.getUTCMinutes())}`;
  }
  function doCampo(v) {
    const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(v || "");
    return m ? Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]) + FUSO : NaN;
  }
  function quandoBr(ms) {
    if (!ms) return "";
    const d = new Date(ms - FUSO);
    return `${SEMANA[d.getUTCDay()]} ${dois(d.getUTCDate())}/${dois(d.getUTCMonth() + 1)} às ${dois(d.getUTCHours())}:${dois(d.getUTCMinutes())}`;
  }
  var PAGOS = ["pago", "etiqueta", "postado", "entregue"];
  function situacaoNaLista(f, lista, agora) {
    if (f.status === "cancelado") return { txt: "Cancelado", cor: "neutral" };
    if (PAGOS.includes(f.status)) {
      if (f.status === "pago") return { txt: "Pago · etiqueta saindo", cor: "green" };
      if (f.status === "etiqueta") return { txt: "Etiqueta pronta", cor: "green" };
      return { txt: f.status === "postado" ? "Postado" : "Entregue", cor: "neutral" };
    }
    if (agora < lista.divulgacao) return { txt: "Esperando a cotação", cor: "neutral" };
    if (agora > lista.pagamento) return { txt: "Não pagou no prazo · vai na próxima coleta", cor: "amber" };
    return { txt: f.status === "aguardando_pagamento" ? "Pagando" : "Escolhendo o frete", cor: "amber" };
  }
  var escapar = (s) =>
    String(s === null || s === void 0 ? "" : s).replace(
      /[&<>"']/g,
      (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
    );
  function imprimir(lista, pedidos, agora) {
    const linhas = pedidos
      .map((f, i) => {
        const s = situacaoNaLista(f, lista, agora);
        const pecas = (f.itens || f.pecas || []).map((p) => escapar(p.nome)).join("<br>");
        const serv = f.servico ? `${escapar(f.servico.empresa)} ${escapar(f.servico.nome)}` : "—";
        return `<tr><td>${i + 1}</td><td><strong>${escapar(f.clienteNome)}</strong><br><small>${escapar(f.whatsapp || "")}</small></td><td>${escapar([f.cidade, f.uf].filter(Boolean).join("/") || "—")}</td><td>${pecas || "—"}</td><td>${serv}</td><td>${escapar(s.txt)}${f.rastreio && f.rastreio.codigo ? `<br><small>${escapar(f.rastreio.codigo)}</small>` : ""}</td><td class="ok"></td></tr>`;
      })
      .join("");
    const w = window.open("", "_blank");
    if (!w) return false;
    w.document
      .write(`<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>${escapar(lista.nome)}</title><style>
    body{font-family:system-ui,sans-serif;color:#222;margin:24px}h1{font-size:22px;margin:0 0 4px}p{margin:0 0 14px;font-size:13px;color:#555}
    table{width:100%;border-collapse:collapse;font-size:13px}th,td{border:1px solid #bbb;padding:6px 8px;text-align:left;vertical-align:top}
    th{background:#f2f2f2}td.ok{width:34px}small{color:#666}@media print{body{margin:10mm}}</style></head><body>
    <h1>${escapar(lista.nome)}</h1>
    <p>Abertura ${escapar(quandoBr(lista.abertura))} · Fechamento ${escapar(quandoBr(lista.fechamento))} · Cotações ${escapar(quandoBr(lista.divulgacao))} · Pagamento até ${escapar(quandoBr(lista.pagamento))} · Coleta ${escapar(quandoBr(lista.coleta))} · ${pedidos.length} ${pedidos.length === 1 ? "pedido" : "pedidos"}</p>
    <table><thead><tr><th>#</th><th>Cliente</th><th>Cidade</th><th>Peças</th><th>Transportadora</th><th>Situação</th><th>✓</th></tr></thead><tbody>${linhas || '<tr><td colspan="7">Nenhum pedido nesta lista.</td></tr>'}</tbody></table>
    <script>window.onload=function(){window.print()}<\/script></body></html>`);
    w.document.close();
    return true;
  }
  var C = {
    cartao: {
      background: t.surface,
      border: `1px solid ${t.line}`,
      borderRadius: 18,
      padding: "18px 20px",
      margin: "14px 20px 0",
    },
    topo: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap" },
    titulo: {
      fontFamily: display,
      fontWeight: 600,
      fontSize: 24,
      color: t.ink,
      display: "flex",
      alignItems: "center",
      gap: 10,
      margin: 0,
    },
    selo: (aberta) => ({
      fontFamily: "inherit",
      fontSize: 12,
      fontWeight: 500,
      padding: "2px 9px",
      borderRadius: 20,
      background: aberta ? t.greenSoft : t.line,
      color: aberta ? t.green : t.inkSoft,
    }),
    botoes: { display: "flex", gap: 8, flexWrap: "wrap" },
    btnClaro: {
      background: t.surface,
      border: `1px solid ${t.line}`,
      borderRadius: 22,
      padding: "10px 16px",
      fontSize: 14,
      color: t.ink,
      fontFamily: "inherit",
      cursor: "pointer",
    },
    btnEscuro: {
      background: t.ink,
      border: `1px solid ${t.ink}`,
      borderRadius: 22,
      padding: "10px 16px",
      fontSize: 14,
      color: "#FFFEFB",
      fontFamily: "inherit",
      cursor: "pointer",
    },
    grade: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))", columnGap: 18 },
    resumo: {
      display: "flex",
      gap: 14,
      flexWrap: "wrap",
      fontSize: 14,
      color: t.inkSoft,
      marginTop: 16,
      paddingTop: 14,
      borderTop: `1px solid ${t.line}`,
    },
    pedido: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      gap: 10,
      width: "100%",
      background: "none",
      border: "none",
      borderTop: `1px solid ${t.line}`,
      padding: "10px 0",
      textAlign: "left",
      fontFamily: "inherit",
      cursor: "pointer",
      color: t.ink,
    },
  };
  function ListaDaSemana({ fretes, ligada, agora, onFlash, abrirFrete, irParaAjustes }) {
    const [dados, setDados] = useState(null);
    const [escolhida, setEscolhida] = useState("");
    const [form, setForm] = useState(null);
    const [erro, setErro] = useState("");
    const [ocupado, setOcupado] = useState("");
    const [verPedidos, setVerPedidos] = useState(false);
    const carregar = async (manter) => {
      try {
        const r = await chamar("listarListas");
        setDados(r);
        const id =
          manter && r.listas.some((l) => l.id === manter) ? manter : r.atual || (r.listas[0] && r.listas[0].id) || "";
        setEscolhida(id);
      } catch (e) {
        setErro(e.message);
      }
    };
    useEffect(() => {
      if (ligada) carregar();
    }, [ligada]);
    const lista = dados && dados.listas.find((l) => l.id === escolhida);
    useEffect(() => {
      if (lista)
        setForm({
          nome: lista.nome,
          abertura: paraCampo2(lista.abertura),
          fechamento: paraCampo2(lista.fechamento),
          divulgacao: paraCampo2(lista.divulgacao),
          pagamento: paraCampo2(lista.pagamento),
          coleta: paraCampo2(lista.coleta),
        });
    }, [
      lista && lista.id,
      lista && lista.abertura,
      lista && lista.fechamento,
      lista && lista.divulgacao,
      lista && lista.pagamento,
      lista && lista.coleta,
      lista && lista.nome,
    ]);
    if (!ligada) {
      return h(
        "div",
        { style: { ...C.cartao, fontSize: 14, color: t.inkSoft, lineHeight: 1.5 } },
        "Quer juntar os envios numa lista por semana (fechamento, divulgação das cotações e coleta)? Ligue em Ajustes, no bloco Área das clientes.",
        " ",
        h("button", { style: S2.linkRose, onClick: irParaAjustes }, "Ligar a lista da semana"),
      );
    }
    if (!dados || !lista || !form) {
      return h(
        "div",
        { style: { ...C.cartao, fontSize: 14, color: erro ? t.red : t.inkSoft } },
        erro || "Carregando a lista da semana…",
      );
    }
    const aberta = lista.status === "aberta";
    const pedidos = fretes
      .filter((f) => f.listaId === lista.id && f.status !== "cancelado")
      .sort((a, b) => String(a.clienteNome).localeCompare(String(b.clienteNome)));
    const pagos = pedidos.filter((f) => PAGOS.includes(f.status)).length;
    const atrasados = pedidos.filter((f) => !PAGOS.includes(f.status) && agora > lista.pagamento).length;
    const salvar = async () => {
      setErro("");
      const corpo = { id: lista.id, nome: form.nome };
      corpo.abertura = form.abertura ? doCampo(form.abertura) : "";
      for (const k of ["fechamento", "divulgacao", "pagamento", "coleta"]) {
        corpo[k] = doCampo(form[k]);
        if (!Number.isFinite(corpo[k])) return setErro("Preencha todas as datas.");
      }
      setOcupado("salvar");
      try {
        await chamar("salvarLista", corpo);
        await carregar(lista.id);
        onFlash("Datas salvas");
      } catch (e) {
        setErro(e.message);
      } finally {
        setOcupado("");
      }
    };
    const fechar = async () => {
      if (!window.confirm(`Fechar "${lista.nome}" agora? Os próximos pedidos de envio vão para a lista seguinte.`))
        return;
      setOcupado("fechar");
      try {
        await chamar("fecharLista", { id: lista.id });
        await carregar(lista.id);
        onFlash("Lista fechada");
      } catch (e) {
        setErro(e.message);
      } finally {
        setOcupado("");
      }
    };
    const campo = (k, rotulo, ajuda) =>
      h(
        "div",
        null,
        h("label", { style: S2.label, htmlFor: `lista-${k}` }, rotulo),
        h("input", {
          id: `lista-${k}`,
          type: k === "nome" ? "text" : "datetime-local",
          style: S2.input,
          value: form[k],
          onChange: (e) => setForm({ ...form, [k]: e.target.value }),
        }),
        ajuda && h("p", { style: { ...S2.ajuda, fontSize: 12 } }, ajuda),
      );
    return h(
      "section",
      { style: C.cartao, "aria-label": "Lista da semana" },
      h(
        "div",
        { style: C.topo },
        h("h2", { style: C.titulo }, lista.nome, h("span", { style: C.selo(aberta) }, aberta ? "aberta" : "fechada")),
        h(
          "div",
          { style: C.botoes },
          h(
            "button",
            {
              style: C.btnClaro,
              onClick: () =>
                imprimir(lista, pedidos, agora) || onFlash("Libere as janelas (pop-up) deste site para imprimir"),
            },
            "Lista para impressão",
          ),
          aberta &&
            h(
              "button",
              { style: C.btnEscuro, disabled: !!ocupado, onClick: fechar },
              ocupado === "fechar" ? "Fechando…" : "Fechar lista",
            ),
        ),
      ),
      dados.listas.length > 1 &&
        h(
          "select",
          {
            "aria-label": "Escolher a semana",
            style: { ...S2.input, marginTop: 12, padding: "9px 12px", fontSize: 14, width: "auto" },
            value: lista.id,
            onChange: (e) => setEscolhida(e.target.value),
          },
          dados.listas.map((l) =>
            h("option", { key: l.id, value: l.id }, l.nome, " ", l.status === "aberta" ? "(aberta)" : ""),
          ),
        ),
      h(
        "div",
        { style: C.grade },
        campo("nome", "Nome da lista"),
        campo(
          "abertura",
          "Abertura dos pedidos",
          "Antes disso o botão de pedir envio fica desligado para as clientes.",
        ),
        campo(
          "fechamento",
          "Fechamento",
          aberta ? "A lista fecha sozinha neste horário." : "Depois disso, os pedidos vão para a lista seguinte.",
        ),
        campo(
          "divulgacao",
          "Divulgação das cotações",
          "A partir daqui a cliente vê o frete, escolhe a transportadora e paga.",
        ),
        campo("pagamento", "Pagamento do frete até", "Quem pagar depois ainda pode pagar, mas vai na coleta seguinte."),
        campo("coleta", "Coleta"),
      ),
      erro && h("p", { style: S2.erro }, erro),
      h(
        "button",
        { style: { ...C.btnEscuro, marginTop: 16, padding: "11px 20px" }, disabled: !!ocupado, onClick: salvar },
        ocupado === "salvar" ? "Salvando…" : "Salvar datas",
      ),
      h(
        "div",
        { style: C.resumo },
        h(
          "span",
          null,
          h("strong", { style: { color: t.ink } }, pedidos.length),
          " ",
          pedidos.length === 1 ? "pedido" : "pedidos",
        ),
        h("span", null, h("strong", { style: { color: t.ink } }, pagos), " ", pagos === 1 ? "pago" : "pagos"),
        agora > lista.pagamento &&
          atrasados > 0 &&
          h("span", { style: { color: t.amber } }, atrasados, " sem pagar no prazo"),
        agora < (lista.abertura || 0) && h("span", null, "pedidos abrem ", quandoBr(lista.abertura)),
        agora < lista.divulgacao && h("span", null, "cotações saem ", quandoBr(lista.divulgacao)),
        pedidos.length > 0 &&
          h(
            "button",
            { style: S2.linkRose, onClick: () => setVerPedidos(!verPedidos), "aria-expanded": verPedidos },
            verPedidos ? "Esconder pedidos" : "Ver pedidos",
          ),
      ),
      verPedidos &&
        h(
          "div",
          { style: { marginTop: 6 } },
          pedidos.map((f) => {
            const s = situacaoNaLista(f, lista, agora);
            return h(
              "button",
              { key: f.id, style: C.pedido, onClick: () => abrirFrete(f.id) },
              h(
                "span",
                { style: { minWidth: 0 } },
                h("span", { style: { fontWeight: 500 } }, f.clienteNome),
                h(
                  "span",
                  { style: { display: "block", fontSize: 13, color: t.inkSoft } },
                  (f.itens || []).length,
                  " ",
                  (f.itens || []).length === 1 ? "peça" : "peças",
                  f.cidade ? ` · ${f.cidade}/${f.uf}` : "",
                  f.servico ? ` · ${f.servico.empresa} ${f.servico.nome}` : "",
                ),
              ),
              h(ChipStatus, { cor: s.cor }, s.txt),
            );
          }),
        ),
    );
  }

  // app/fretes/postagens.jsx
  var C2 = {
    cartao: {
      background: t.surface,
      border: `1px solid ${t.line}`,
      borderRadius: 16,
      padding: "14px 16px",
      marginBottom: 10,
    },
    topo: { display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 10 },
    nome: {
      fontFamily: display,
      fontSize: 19,
      fontWeight: 600,
      color: t.ink,
      background: "none",
      border: "none",
      padding: 0,
      cursor: "pointer",
      textAlign: "left",
    },
    sub: { fontSize: 13, color: t.inkSoft, marginTop: 2 },
    pecas: { listStyle: "none", margin: "10px 0 0", padding: 0, borderTop: `1px solid ${t.line}` },
    peca: {
      display: "flex",
      justifyContent: "space-between",
      gap: 10,
      fontSize: 14,
      padding: "7px 0",
      borderBottom: `1px solid ${t.line}`,
      color: t.ink,
    },
    acoes: { display: "flex", gap: 8, flexWrap: "wrap", marginTop: 12 },
    btn: { ...S2.ctaGhost, marginTop: 0, width: "auto", flex: "1 1 160px", padding: "11px 14px", fontSize: 14 },
    btnForte: { ...S2.cta, marginTop: 0, width: "auto", flex: "1 1 160px", padding: "11px 14px", fontSize: 14 },
  };
  var primeiroNome2 = (s) =>
    String(s || "")
      .trim()
      .split(/\s+/)[0] || "";
  var dataBr = (iso) => (/^\d{4}-\d{2}-\d{2}$/.test(iso || "") ? `${iso.slice(8, 10)}/${iso.slice(5, 7)}` : "");
  function SacolinhasAtivas({ dados, erro }) {
    if (erro) return h("p", { style: { ...S2.erro, margin: "0 20px" } }, erro);
    if (!dados) return h("div", { style: S2.empty }, h("p", { style: S2.emptyTxt }, "Carregando…"));
    if (!dados.clientes.length) {
      return h(
        "div",
        { style: S2.empty },
        h("p", { style: S2.emptyTitle }, "Nenhuma sacolinha juntando peças"),
        h("p", { style: S2.emptyTxt }, "Quando uma cliente pagar peças e ainda não pedir o envio, ela aparece aqui."),
      );
    }
    return h(
      "div",
      { style: { padding: "0 20px" } },
      h(
        "p",
        { style: { ...S2.ajuda, marginTop: 0 } },
        "Pagaram as peças e ainda não pediram o envio. As peças ficam guardadas aqui até elas pedirem.",
      ),
      dados.clientes.map((c) =>
        h(
          "article",
          { key: c.clienteId, style: C2.cartao },
          h(
            "div",
            { style: C2.topo },
            h("span", { style: { ...C2.nome, cursor: "default" } }, c.nome),
            h("strong", { style: { fontSize: 15 } }, brlCentavos(c.totalCentavos)),
          ),
          h(
            "p",
            { style: C2.sub },
            c.pecas.length,
            " ",
            c.pecas.length === 1 ? "peça paga" : "peças pagas",
            " · juntando desde ",
            dataBr(c.desde),
          ),
          h(
            "ul",
            { style: C2.pecas },
            c.pecas.map((p) =>
              h(
                "li",
                { key: p.id, style: C2.peca },
                h(
                  "span",
                  null,
                  p.nome,
                  p.codigo ? h("span", { style: { color: t.inkFaint } }, " · cód. ", p.codigo) : null,
                  p.prazoVencido ? h("span", { style: { color: t.amber } }, " · prazo de envio passou") : null,
                ),
                h("span", { style: { whiteSpace: "nowrap" } }, brlCentavos(p.valorCentavos)),
              ),
            ),
          ),
          c.whatsapp &&
            h(
              "div",
              { style: C2.acoes },
              h(
                "a",
                {
                  style: C2.btn,
                  href: linkDoWhatsapp(
                    c.whatsapp,
                    `Oi ${primeiroNome2(c.nome)}! Suas peças pagas estão guardadas na sacolinha. Quando quiser receber, é só pedir o envio na Minha central.`,
                  ),
                  target: "_blank",
                  rel: "noopener noreferrer",
                },
                "Lembrar pelo WhatsApp",
              ),
            ),
        ),
      ),
    );
  }
  function CartaoEmbalar({ f, situacao: situacao2, onAbrir, onFlash, aoMudar }) {
    const [ocupado, setOcupado] = useState("");
    const noPacote = [...(Array.isArray(f.pecas) ? f.pecas : []), ...(Array.isArray(f.itens) ? f.itens : [])];
    const etiquetaPronta = f.etiqueta && f.etiqueta.etapa === "gerada";
    const destino = f.cidade ? `${f.cidade}/${f.uf}` : "";
    const imprimir2 = async () => {
      const janela = window.open("", "_blank");
      setOcupado("imprimir");
      try {
        const r = await chamar("urlEtiqueta", { freteId: f.id });
        if (janela && /^https:\/\//.test(r.url)) janela.location.href = r.url;
        else onFlash("Libere as janelas (pop-up) deste site para imprimir");
      } catch (e) {
        if (janela) janela.close();
        onFlash(e.message);
      }
      setOcupado("");
    };
    const despachar = async () => {
      setOcupado("despachar");
      try {
        await chamar("marcarDespachado", { freteId: f.id });
        onFlash("Marcado como entregue à transportadora");
        aoMudar();
      } catch (e) {
        onFlash(e.message);
      }
      setOcupado("");
    };
    return h(
      "article",
      { style: { ...C2.cartao, ...(f.status === "pago" ? { borderColor: t.green } : {}) } },
      h(
        "div",
        { style: C2.topo },
        h("button", { style: C2.nome, onClick: () => onAbrir(f.id) }, f.clienteNome),
        f.servico && h("span", { style: { fontSize: 14, color: t.inkSoft } }, brlCentavos(f.servico.precoCentavos)),
      ),
      h(
        "p",
        { style: C2.sub },
        [
          f.servico ? `${f.servico.empresa} ${f.servico.nome}` : "",
          destino,
          f.pagamento && f.pagamento.pagoEm ? `pago ${dataHora(f.pagamento.pagoEm)}` : "",
        ]
          .filter(Boolean)
          .join(" · "),
      ),
      h("div", { style: { marginTop: 8 } }, h(ChipStatus, { cor: situacao2.cor }, situacao2.txt)),
      h(
        "ul",
        { style: C2.pecas, "aria-label": "O que vai no pacote" },
        noPacote.length
          ? noPacote.map((p, i) =>
              h(
                "li",
                { key: p.id || i, style: C2.peca },
                h("span", null, "☐ ", p.nome),
                h("span", { style: { whiteSpace: "nowrap", color: t.inkSoft } }, brlCentavos(p.centavos)),
              ),
            )
          : h("li", { style: { ...C2.peca, color: t.inkSoft } }, f.conteudo || "Peças combinadas com a cliente"),
      ),
      h(
        "div",
        { style: C2.acoes },
        f.status === "pago" && h("button", { style: C2.btnForte, onClick: () => onAbrir(f.id) }, "Gerar etiqueta"),
        etiquetaPronta &&
          h(
            "button",
            { style: C2.btnForte, disabled: !!ocupado, onClick: imprimir2 },
            ocupado === "imprimir" ? "Abrindo…" : "Imprimir etiqueta",
          ),
        f.status === "etiqueta" &&
          !f.despachadoEm &&
          h(
            "button",
            { style: C2.btn, disabled: !!ocupado, onClick: despachar },
            ocupado === "despachar" ? "Marcando…" : "Entregue à transportadora",
          ),
      ),
    );
  }

  // app/moldura.jsx
  var TELA_GRANDE = "(min-width: 960px)";
  function useTelaGrande() {
    const consulta = typeof window !== "undefined" && window.matchMedia ? window.matchMedia(TELA_GRANDE) : null;
    const [grande, setGrande] = useState(() => !!(consulta && consulta.matches));
    useEffect(() => {
      if (!consulta) return void 0;
      const ouvir = () => setGrande(consulta.matches);
      consulta.addEventListener("change", ouvir);
      return () => consulta.removeEventListener("change", ouvir);
    }, []);
    return grande;
  }
  var PETALA = "M0 -8C-6 -18 -26 -24 -24 -44C-22 -60 -5 -62 0 -50C5 -62 22 -60 24 -44C26 -24 6 -18 0 -8Z";
  function FlorDaMarca({ tamanho = 34 }) {
    return h(
      "svg",
      { viewBox: "-64 -64 128 128", width: tamanho, height: tamanho, "aria-hidden": "true", class: "painel-flor" },
      [0, 45, 90, 135, 180, 225, 270, 315].map((a) => h("path", { key: a, d: PETALA, transform: `rotate(${a})` })),
      h("circle", { r: "8", class: "miolo" }),
      h("circle", { r: "4", class: "centro" }),
    );
  }
  var ICONES = {
    painel: "M4 4h7v7H4zM13 4h7v4h-7zM13 10h7v10h-7zM4 13h7v7H4z",
    pagamentos: "M3 6h18v12H3zM3 10h18M7 15h4",
    postagens:
      "M3 7h11v9H3zM14 10h4l3 3v3h-7zM7 19a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zM17 19a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z",
    relatorios: "M4 20V4M4 20h16M8 16v-4M12 16V8M16 16v-6",
    live: "M4 6h16M4 12h16M4 18h10",
    farm: "M8 3h8l4 4-3 3v11H7V10L4 7z",
    calendario: "M4 6h16v14H4zM4 10h16M9 3v5M15 3v5",
    clientes: "M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21a7 7 0 0 1 14 0M17 3.5a4 4 0 0 1 0 7.5M22 21a7 7 0 0 0-4-6.3",
    fretes: "M3 7.5 12 3l9 4.5v9L12 21l-9-4.5zM3 7.5 12 12l9-4.5M12 12v9",
    ajustes:
      "M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M14 6a2 2 0 1 0 4 0 2 2 0 0 0-4 0M8 12a2 2 0 1 0 4 0 2 2 0 0 0-4 0M16 18a2 2 0 1 0 4 0 2 2 0 0 0-4 0",
    conexoes: "M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1",
    central: "M5 8h14l-1.2 11.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8zM9 8V6.5a3 3 0 0 1 6 0V8",
    conta: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.5 21a7.5 7.5 0 0 1 15 0",
    sair: "M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10",
  };
  function Icone({ nome }) {
    return h(
      "svg",
      { viewBox: "0 0 24 24", "aria-hidden": "true", class: "painel-icone" },
      h("path", { d: ICONES[nome] }),
    );
  }
  var SECOES = [
    {
      grupo: "",
      soDona: true,
      itens: [{ id: "painel", nome: "Painel", icone: "painel", href: "/fretes.html#painel", pagina: "fretes" }],
    },
    {
      grupo: "Live",
      itens: [
        { id: "hoje", nome: "Live", icone: "live", href: "/#live", pagina: "app" },
        { id: "farm", nome: "Farm", icone: "farm", href: "/#farm", pagina: "app" },
        { id: "calendario", nome: "Calendário", icone: "calendario", href: "/#calendario", pagina: "app" },
        { id: "clientes", nome: "Clientes", icone: "clientes", href: "/#clientes", pagina: "app" },
      ],
    },
    {
      grupo: "Loja",
      soDona: true,
      itens: [
        {
          id: "pagamentos",
          nome: "Pagamentos",
          icone: "pagamentos",
          href: "/fretes.html#pagamentos",
          pagina: "fretes",
        },
        { id: "fretes", nome: "Fretes e postagens", icone: "postagens", href: "/fretes.html", pagina: "fretes" },
        {
          id: "relatorios",
          nome: "Relatórios",
          icone: "relatorios",
          href: "/fretes.html#relatorios",
          pagina: "fretes",
        },
      ],
    },
    {
      grupo: "Configurações",
      soDona: true,
      itens: [
        { id: "ajustes", nome: "Ajustes", icone: "ajustes", href: "/fretes.html#ajustes", pagina: "fretes" },
        { id: "conexoes", nome: "Conexões", icone: "conexoes", href: "/fretes.html#conexoes", pagina: "fretes" },
      ],
    },
  ];
  function Moldura({ pagina, ativo, usuario, avisos = {}, aoNavegar, aoConta, children }) {
    const dona = usuario && usuario.papel === "dono";
    const grande = useTelaGrande();
    const clicar = (item) => (e) => {
      if (item.pagina !== pagina || !aoNavegar) return;
      e.preventDefault();
      aoNavegar(item.id);
    };
    return h(
      "div",
      { class: "painel" },
      grande &&
        h(
          "aside",
          { class: "painel-lateral", "aria-label": "Menu do painel" },
          h(
            "a",
            { class: "painel-marca", href: "/#live" },
            h(FlorDaMarca, null),
            h("span", null, "Delas para Elas", h("small", null, "brechó & outlet")),
          ),
          h(
            "nav",
            null,
            SECOES.filter((g) => !g.soDona || dona).map((g) =>
              h(
                "div",
                { key: g.grupo || "inicio", class: "painel-grupo" },
                g.grupo && h("p", { class: "painel-grupo-nome" }, g.grupo),
                g.itens.map((item) =>
                  h(
                    "a",
                    {
                      key: item.id,
                      href: item.href,
                      class: "painel-item",
                      "aria-current": ativo === item.id ? "page" : void 0,
                      onClick: clicar(item),
                    },
                    h(Icone, { nome: item.icone }),
                    h("span", null, item.nome),
                    avisos[item.id] > 0 && h("b", { class: "painel-aviso" }, avisos[item.id]),
                  ),
                ),
              ),
            ),
            h(
              "a",
              { class: "painel-item painel-central", href: "/minha-central", target: "_blank", rel: "noopener" },
              h(Icone, { nome: "central" }),
              h("span", null, "Área das clientes"),
            ),
          ),
          usuario &&
            h(
              "div",
              { class: "painel-quem" },
              h("p", null, h("strong", null, dona ? "Dona" : "Equipe"), h("span", null, usuario.email)),
              aoConta
                ? h(
                    "button",
                    { type: "button", class: "painel-item", onClick: aoConta },
                    h(Icone, { nome: "conta" }),
                    h("span", null, "Minha conta"),
                  )
                : h(
                    "a",
                    { class: "painel-item", href: "/#conta" },
                    h(Icone, { nome: "conta" }),
                    h("span", null, "Minha conta"),
                  ),
            ),
        ),
      h("div", { class: "painel-conteudo" }, children),
    );
  }

  // app/fretes/fretes.jsx
  var primeiroNome3 = (s) =>
    String(s || "")
      .trim()
      .split(/\s+/)[0] || "";
  function situacao(f, agora) {
    const p = f.pagamento;
    switch (f.status) {
      case "criado":
        return f.cep
          ? { txt: "Cliente escolhendo o frete", cor: "amber" }
          : { txt: "Aguardando a cliente abrir o link", cor: "amber" };
      case "aguardando_pagamento":
        return p && p.status === "pending" && p.expiraEm && p.expiraEm < agora
          ? { txt: p.tipo === "checkout" ? "Link de pagamento venceu" : "Pix venceu sem pagamento", cor: "amber" }
          : { txt: p && p.tipo === "checkout" ? "Aguardando o pagamento" : "Aguardando o Pix", cor: "amber" };
      case "pago":
        return { txt: "Pago · gerar etiqueta", cor: "green" };
      case "etiqueta":
        return f.despachadoEm
          ? { txt: "Despachado · aguardando o bip", cor: "green" }
          : { txt: "Etiqueta pronta · embalar e postar", cor: "green" };
      case "postado":
        return { txt: "Postado · a caminho", cor: "neutral" };
      case "entregue":
        return { txt: "Entregue", cor: "neutral" };
      case "quitado":
        return { txt: "Peças pagas pelo site", cor: "green" };
      case "cancelado":
        return { txt: "Cancelado", cor: "neutral" };
      default:
        return { txt: f.status || "—", cor: "neutral" };
    }
  }
  var SECOES_DA_LOJA = ["painel", "pagamentos", "fretes", "relatorios"];
  var TITULOS_DA_LOJA = {
    painel: "Painel",
    pagamentos: "Pagamentos",
    fretes: "Fretes e postagens",
    relatorios: "Relatórios",
  };
  var ehEnvio = (f) => f.tipo !== "pecas";
  var FILTROS = [
    ["ativos", "Em andamento", (f) => ehEnvio(f) && f.status !== "entregue" && f.status !== "cancelado"],
    ["sacolinhas", "Sacolinhas ativas", () => false],
    [
      "aguardando",
      "Lista da semana",
      (f) => ehEnvio(f) && (f.status === "criado" || f.status === "aguardando_pagamento"),
    ],
    ["embalar", "Prontos para embalar", (f) => ehEnvio(f) && (f.status === "pago" || f.status === "etiqueta")],
    ["postados", "Postados / concluídos", (f) => ehEnvio(f) && (f.status === "postado" || f.status === "entregue")],
    ["todos", "Todos", () => true],
  ];
  var ESTEIRA = [
    ["sacolinhas", "Sacolinhas ativas", "pagaram peças, sem pedir envio"],
    ["aguardando", "Lista da semana", "aguardando cotação ou pagamento do frete"],
    ["embalar", "Prontos para embalar", "frete pago · etiqueta e postagem"],
    ["postados", "Postados / concluídos", "a caminho e entregues"],
  ];
  var FILTRO_ANTIGO = { etiqueta: "embalar", postar: "embalar", caminho: "postados", entregues: "postados" };
  var GRUPOS_ANDAMENTO = [
    ["pago", "Prontos para embalar · gerar a etiqueta"],
    ["etiqueta", "Prontos para embalar · imprimir e postar"],
    ["aguardando_pagamento", "Lista da semana · esperando o pagamento do frete"],
    ["criado", "Lista da semana · esperando a cotação ou a escolha do frete"],
    ["postado", "Postados · a caminho"],
  ];
  function textoPagamento(f, agora) {
    const p = f.pagamento;
    if (!p) return f.status === "cancelado" ? "—" : "A cliente ainda não escolheu o frete";
    if (p.status === "approved") return `Pago em ${dataHora(p.pagoEm)}`;
    if (p.status === "pending") {
      const nome = p.tipo === "checkout" ? "o pagamento" : "o Pix";
      return p.expiraEm > agora
        ? `Aguardando ${nome} (vale até ${dataHora(p.expiraEm)})`
        : p.tipo === "checkout"
          ? "Link de pagamento venceu"
          : "Pix venceu sem pagamento";
    }
    if (p.status === "refunded") return "Pagamento estornado";
    return { expired: "Venceu", cancelled: "Cancelado", rejected: "Recusado" }[p.status] || String(p.status);
  }
  function CartaoFrete({ f, agora, onAbrir }) {
    const s = situacao(f, agora);
    const preco = f.servico ? brlCentavos(f.servico.precoCentavos) : "";
    const pacote = f.caixa ? `${f.caixa.nome} · ${pesoTexto(f.pesoKg)}` : "";
    const destino = f.cidade ? `${f.cidade}/${f.uf}` : "";
    return h(
      "button",
      { style: { ...S2.card, ...(f.status === "pago" ? { borderColor: t.green } : {}) }, onClick: () => onAbrir(f.id) },
      h(
        "div",
        { style: S2.cardTop },
        h(
          "div",
          { style: { minWidth: 0 } },
          h("div", { style: S2.cliNome }, f.clienteNome),
          h(
            "div",
            { style: S2.cliSub },
            [pacote, destino, f.servico ? `${f.servico.empresa} ${f.servico.nome}` : ""].filter(Boolean).join(" · "),
          ),
        ),
        preco && h("div", { style: S2.preco }, preco),
      ),
      h(ChipStatus, { cor: s.cor }, s.txt),
      h("span", { style: { fontSize: 12, color: t.inkFaint, marginLeft: 8 } }, dataHora(f.criadoEm)),
      f.alerta && f.alerta.texto && h("div", { style: S2.alertaLinha }, f.alerta.texto),
    );
  }
  var PESOS_RAPIDOS = [0.3, 0.5, 1, 1.5, 2, 3];
  function SheetNovo({ clientes, config, onClose, onFlash, aoMudar, clienteInicial }) {
    const [nome, setNome] = useState(clienteInicial ? clienteInicial.nome : "");
    const [cliente, setCliente] = useState(clienteInicial || null);
    const [wpp, setWpp] = useState(clienteInicial ? clienteInicial.whatsapp || "" : "");
    const [caixaId, setCaixaId] = useState(config.caixas[0].id);
    const [peso, setPeso] = useState("");
    const [declarado, setDeclarado] = useState(String(config.valorDeclaradoPadrao).replace(".", ","));
    const [conteudo, setConteudo] = useState(config.conteudoPadrao);
    const [obs, setObs] = useState("");
    const [mais, setMais] = useState(false);
    const [live, setLive] = useState(null);
    const [vendas, setVendas] = useState([]);
    const [marcadas, setMarcadas] = useState([]);
    const [erro, setErro] = useState("");
    const [salvando, setSalvando] = useState(false);
    const [criado, setCriado] = useState(null);
    const sugestoes = useMemo(() => {
      const q = norm(nome);
      if (!q || cliente) return [];
      return clientes.filter((c) => norm(c.nome).includes(q)).slice(0, 6);
    }, [nome, cliente, clientes]);
    useEffect(() => {
      setLive(null);
      setVendas([]);
      setMarcadas([]);
      if (!cliente || !cliente.id) return void 0;
      let vivo = true;
      chamar("vendasDaCliente", { clienteId: cliente.id })
        .then((lista) => {
          if (!vivo || !Array.isArray(lista) || !lista.length) return;
          const ultima = lista.reduce((m, v) => (v.data > m ? v.data : m), "");
          const total = lista.filter((v) => v.data === ultima).reduce((x, v) => x + (Number(v.valor) || 0), 0);
          if (total > 0) setLive({ data: ultima, total });
          const abertas = lista
            .filter((v) => !v.pago && v.valor > 0)
            .sort((a, b) => (a.data < b.data ? 1 : a.data > b.data ? -1 : 0));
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
      setWpp(c.whatsapp || "");
      setErro("");
    };
    const alternar = (id) => setMarcadas((m) => (m.includes(id) ? m.filter((x) => x !== id) : [...m, id]));
    const totalPecas = vendas.filter((v) => marcadas.includes(v.id)).reduce((x, v) => x + v.valor, 0);
    const criar = async () => {
      const pesoNum = lerNumero(peso);
      const declNum = lerNumero(declarado);
      if (nome.trim().length < 2) return setErro("Escreva o nome da cliente.");
      if (!config.origemCep) return setErro("Antes de criar links, informe o CEP de origem em Ajustes.");
      if (!Number.isFinite(pesoNum) || pesoNum < 0.01 || pesoNum > 30)
        return setErro("Informe o peso em kg (entre 0,01 e 30).");
      if (!Number.isFinite(declNum) || declNum < 1 || declNum > 1e4)
        return setErro("O valor declarado deve ficar entre R$ 1,00 e R$ 10.000,00.");
      setSalvando(true);
      setErro("");
      try {
        const r = await chamar("criarFrete", {
          clienteId: cliente ? cliente.id : "",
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
      const mensagem = preencher(config.mensagemLink, { nome: primeiroNome3(criado.nome), link });
      return h(
        Folha,
        { titulo: "Link pronto", onClose },
        h(
          "p",
          { style: { ...S2.subtitulo, lineHeight: 1.5 } },
          "Envie para ",
          h("strong", null, primeiroNome3(criado.nome)),
          ". Ela digita o CEP, escolhe o frete e paga",
          " ",
          criado.comPecas ? "as peças e o frete de uma vez" : "o frete",
          ", com Pix, cartão de crédito ou débito. Você é avisada aqui quando cair.",
        ),
        h(LinhaCopiavel, { texto: link, onCopiado: (ok) => onFlash(ok ? "Link copiado" : "Não consegui copiar") }),
        h(
          "a",
          {
            style: { ...S2.ctaVerde, marginTop: 14 },
            href: linkDoWhatsapp(criado.whatsapp, mensagem),
            target: "_blank",
            rel: "noopener noreferrer",
          },
          "Enviar pelo WhatsApp",
        ),
        h(
          "button",
          {
            style: S2.ctaGhost,
            onClick: async () => {
              try {
                await navigator.clipboard.writeText(mensagem);
                onFlash("Mensagem copiada");
              } catch {
                onFlash("Não consegui copiar");
              }
            },
          },
          "Copiar a mensagem pronta",
        ),
        h("button", { style: { ...S2.ctaGhost, border: "none" }, onClick: onClose }, "Concluir"),
      );
    }
    return h(
      Folha,
      { titulo: "Novo frete", onClose },
      h("label", { style: { ...S2.label, marginTop: 4 } }, "Cliente"),
      h("input", {
        style: S2.input,
        value: nome,
        placeholder: "Nome da cliente",
        autoCapitalize: "words",
        onChange: (e) => {
          setNome(e.target.value);
          setCliente(null);
          setErro("");
        },
      }),
      sugestoes.length > 0 &&
        h(
          "div",
          { style: S2.sugBox },
          sugestoes.map((c) =>
            h(
              "button",
              { key: c.id, style: S2.sugItem, onClick: () => escolher(c) },
              h("span", null, c.nome),
              h("span", { style: { fontSize: 13, color: t.inkFaint } }, c.whatsapp || ""),
            ),
          ),
        ),
      h("label", { style: S2.label }, "WhatsApp da cliente"),
      h("input", {
        style: S2.input,
        type: "tel",
        inputMode: "tel",
        placeholder: "(47) 99999-9999",
        value: wpp,
        onChange: (e) => setWpp(e.target.value),
      }),
      cliente &&
        vendas.length > 0 &&
        h(
          Fragment,
          null,
          h("label", { style: S2.label }, "Peças neste link (cobradas junto com o frete)"),
          h(
            "div",
            { style: S2.sugBox },
            vendas.map((v) =>
              h(
                "button",
                {
                  key: v.id,
                  style: S2.sugItem,
                  onClick: () => alternar(v.id),
                  role: "checkbox",
                  "aria-checked": marcadas.includes(v.id),
                },
                h(
                  "span",
                  null,
                  marcadas.includes(v.id) ? "☑" : "☐",
                  " ",
                  v.peca || "Peça",
                  " ",
                  h("span", { style: { fontSize: 12, color: t.inkFaint } }, "· live de ", diaMes(v.data)),
                ),
                h("span", { style: { fontSize: 14 } }, brl(v.valor)),
              ),
            ),
          ),
          h(
            "p",
            { style: S2.ajuda },
            marcadas.length
              ? `${marcadas.length} peça(s) · ${brl(totalPecas)}. A cliente paga isso + o frete de uma vez, e as peças são marcadas como pagas sozinhas quando o pagamento cair.`
              : "Nenhuma peça marcada: o link cobra só o frete.",
          ),
        ),
      h("label", { style: S2.label }, "Caixa"),
      h(
        "div",
        { style: S2.segmento, role: "group", "aria-label": "Caixa" },
        config.caixas.map((c) =>
          h(
            "button",
            {
              key: c.id,
              style: { ...S2.segBtn, ...(caixaId === c.id ? S2.segOn : {}) },
              onClick: () => setCaixaId(c.id),
              "aria-pressed": caixaId === c.id,
            },
            h("div", null, c.nome),
            h(
              "div",
              { style: { fontSize: 12, marginTop: 2, opacity: 0.85 } },
              num(c.comprimento),
              "×",
              num(c.largura),
              "×",
              num(c.altura),
              " cm",
            ),
          ),
        ),
      ),
      h("p", { style: S2.ajuda }, "Comprimento × largura × altura. Para mudar as caixas: Ajustes."),
      h("label", { style: S2.label }, "Peso do pacote (kg)"),
      h("input", {
        style: S2.input,
        inputMode: "decimal",
        placeholder: "Ex.: 0,8",
        value: peso,
        onChange: (e) => {
          setPeso(e.target.value);
          setErro("");
        },
      }),
      h(
        "div",
        { style: { display: "flex", gap: 8, flexWrap: "wrap", marginTop: 8 } },
        PESOS_RAPIDOS.map((p) =>
          h(
            "button",
            {
              key: p,
              style: S2.dica,
              onClick: () => {
                setPeso(String(p).replace(".", ","));
                setErro("");
              },
            },
            pesoTexto(p),
          ),
        ),
      ),
      h("label", { style: S2.label }, "Valor declarado (seguro do envio)"),
      h("input", {
        style: S2.input,
        inputMode: "decimal",
        value: declarado,
        onChange: (e) => setDeclarado(e.target.value),
      }),
      live &&
        h(
          "div",
          { style: { marginTop: 8 } },
          h(
            "button",
            { style: S2.dica, onClick: () => setDeclarado(String(live.total.toFixed(2)).replace(".", ",")) },
            brl(live.total),
            " · peças da live de ",
            diaMes(live.data),
          ),
        ),
      h("p", { style: S2.ajuda }, "Este valor serve para o seguro e para a etiqueta; não é cobrado da cliente."),
      h(
        "button",
        { style: { ...S2.linkRose, marginTop: 14 }, onClick: () => setMais(!mais) },
        mais ? "Ocultar" : "Mais opções",
      ),
      mais &&
        h(
          Fragment,
          null,
          h("label", { style: { ...S2.label, marginTop: 6 } }, "Conteúdo (aparece na etiqueta)"),
          h("input", { style: S2.input, value: conteudo, maxLength: 80, onChange: (e) => setConteudo(e.target.value) }),
          h("label", { style: S2.label }, "Observação só sua (a cliente não vê)"),
          h("input", { style: S2.input, value: obs, maxLength: 200, onChange: (e) => setObs(e.target.value) }),
        ),
      erro && h("p", { style: S2.erro, role: "alert" }, erro),
      h(BotaoAcao, {
        estilo: { ...S2.cta, marginTop: 20 },
        ocupado: salvando,
        rotulo: "Gerar link",
        rotuloOcupado: "Gerando…",
        onClick: criar,
      }),
    );
  }
  function SheetDetalhe({ f, config, onClose, onFlash, aoMudar }) {
    const [ocupado, setOcupado] = useState("");
    const [pontos, setPontos] = useState(null);
    const [erro, setErro] = useState("");
    const [etq, setEtq] = useState(null);
    const [confirmar, setConfirmar] = useState(null);
    const agora = Date.now();
    if (!f) {
      return h(
        Folha,
        { titulo: "Frete", onClose },
        h("p", { style: S2.subtitulo }, "Este frete não está mais na lista."),
      );
    }
    const nome = primeiroNome3(f.clienteNome);
    const link = linkDoFrete(config, f.token);
    const s = situacao(f, agora);
    const r = f.rastreio && f.rastreio.codigo ? f.rastreio : null;
    const etiquetaPronta = f.etiqueta && f.etiqueta.etapa === "gerada";
    const servicoTxt = f.servico ? `${f.servico.empresa} ${f.servico.nome}` : "";
    const precisaPonto = !!(f.etiqueta && /ponto de postagem|ag[eê]ncia|agency/i.test(f.etiqueta.erro || ""));
    const rodar = async (qual, fn) => {
      if (ocupado) return;
      setOcupado(qual);
      setErro("");
      try {
        await fn();
        aoMudar();
      } catch (e) {
        setErro(e.message);
      }
      setOcupado("");
    };
    const conferir = () =>
      rodar("conferir", async () => {
        await chamar("atualizarFrete", { freteId: f.id });
        onFlash("Conferido agora");
      });
    const gerar = (confirmarDiferenca) =>
      rodar("gerar", async () => {
        const resp = await chamar("gerarEtiqueta", { freteId: f.id, confirmarDiferenca: !!confirmarDiferenca });
        if (resp.precisaConfirmar) {
          setConfirmar(resp);
          return;
        }
        setConfirmar(null);
        setEtq(resp);
        onFlash("Etiqueta pronta");
      });
    const buscarPontos = () =>
      rodar("pontos", async () => {
        setPontos(await chamar("agenciasDoFrete", { freteId: f.id }));
      });
    const escolherPonto = (a) =>
      rodar("ponto", async () => {
        await chamar("escolherAgencia", {
          empresaId: pontos.empresaId,
          agenciaId: a.id,
          nome: `${a.nome} — ${a.endereco}${a.cidade ? ` (${a.cidade})` : ""}`,
        });
        setPontos({ ...pontos, escolhida: a.id });
        onFlash("Ponto de postagem salvo. Agora gere a etiqueta.");
      });
    const abrirEtiqueta = () =>
      rodar("imprimir", async () => {
        const resp = await chamar("urlEtiqueta", { freteId: f.id });
        setEtq({ url: resp.url, avisoImpressao: "", codigo: r ? r.codigo : "" });
      });
    const despachar = (desfazer) =>
      rodar("despachar", async () => {
        await chamar("marcarDespachado", { freteId: f.id, desfazer });
        onFlash(desfazer ? "Desfeito" : "Marcado como entregue à transportadora");
      });
    const cancelar = () =>
      rodar("cancelar", async () => {
        await chamar("cancelarFrete", { freteId: f.id });
        onFlash("Link cancelado");
        onClose();
      });
    const urlEtiqueta = httpsOuVazio(etq && etq.url);
    const urlRastreio = httpsOuVazio(r && r.url);
    const msgRastreio = r
      ? `Oi ${nome}! Seu pedido foi enviado 🎉
${servicoTxt ? `${servicoTxt} · ` : ""}código de rastreio: ${r.codigo}
Acompanhe aqui: ${link}`
      : "";
    const msgLink = preencher(config.mensagemLink, { nome, link });
    const linhas = (pares) =>
      pares
        .filter((p) => p[1])
        .map((p) =>
          h(
            "div",
            { key: p[0], style: S2.linha },
            h("span", { style: S2.linhaRot }, p[0]),
            h("span", { style: { textAlign: "right" } }, p[1]),
          ),
        );
    const jaPago = f.status === "pago" || f.status === "etiqueta" || f.status === "postado" || f.status === "entregue";
    const blocoLink = h(
      Fragment,
      null,
      f.status !== "cancelado" &&
        h(
          "div",
          { style: S2.bloco },
          h("p", { style: S2.blocoTitulo }, "Link da cliente"),
          h(LinhaCopiavel, { texto: link, onCopiado: (ok) => onFlash(ok ? "Link copiado" : "Não consegui copiar") }),
          h(
            "a",
            {
              style: { ...S2.ctaGhost, marginTop: 10 },
              href: linkDoWhatsapp(f.whatsapp, r && f.status !== "criado" ? msgRastreio : msgLink),
              target: "_blank",
              rel: "noopener noreferrer",
            },
            r && f.status !== "criado" ? "Avisar o rastreio pelo WhatsApp" : "Reenviar pelo WhatsApp",
          ),
        ),
    );
    const blocoPacote = h(
      Fragment,
      null,
      h(
        "div",
        { style: S2.bloco },
        h("p", { style: S2.blocoTitulo }, "Pacote"),
        linhas([
          [
            "Caixa",
            f.caixa
              ? `${f.caixa.nome} · ${num(f.caixa.comprimento)}×${num(f.caixa.largura)}×${num(f.caixa.altura)} cm`
              : "",
          ],
          ["Peso", pesoTexto(f.pesoKg)],
          ["Valor declarado", f.declaradoCentavos ? brlCentavos(f.declaradoCentavos) : ""],
          ["Conteúdo", f.conteudo],
          ["Observação", f.observacao],
        ]),
      ),
    );
    const blocoEntrega = h(
      Fragment,
      null,
      h(
        "div",
        { style: S2.bloco },
        h("p", { style: S2.blocoTitulo }, "Entrega e pagamento"),
        linhas([
          [
            "Destino",
            f.cidade
              ? `${f.cidade}/${f.uf}${f.cep ? ` · CEP ${String(f.cep).replace(/^(\d{5})(\d{3})$/, "$1-$2")}` : ""}`
              : "",
          ],
          ["Frete", servicoTxt],
          ["Prazo", f.servico && f.servico.prazoDias ? `até ${f.servico.prazoDias} dias úteis` : ""],
          ["Valor do frete", f.servico ? brlCentavos(f.servico.precoCentavos) : ""],
          [
            "Peças",
            Array.isArray(f.pecas) && f.pecas.length
              ? `${f.pecas.map((x) => x.nome).join(", ")} · ${brlCentavos(f.pecasCentavos)}`
              : "",
          ],
          [
            "No pacote",
            Array.isArray(f.itens) && f.itens.length
              ? `${f.itens.map((x) => x.nome).join(", ")} (já pagas antes; este link cobra só o frete)`
              : "",
          ],
          [
            "Brinde",
            f.descontoCentavos
              ? `${(f.brindes || []).map((b) => b.nome).join(", ")} · desconto de ${brlCentavos(f.descontoCentavos)}`
              : "",
          ],
          ["Pedido", f.pedidoPelaCliente ? "pela cliente, na Minha central" : ""],
          ["Total cobrado", f.pagamento && f.pagamento.valorCentavos ? brlCentavos(f.pagamento.valorCentavos) : ""],
          ["Pagamento", textoPagamento(f, agora)],
        ]),
        f.status === "aguardando_pagamento" &&
          h(BotaoAcao, {
            estilo: S2.ctaGhost,
            ocupado: ocupado === "conferir",
            rotulo: "Conferir o pagamento agora",
            rotuloOcupado: "Conferindo…",
            onClick: conferir,
          }),
      ),
    );
    const blocoGerar = h(
      Fragment,
      null,
      confirmar &&
        h(
          "div",
          { style: S2.caixaAviso, role: "alert" },
          "O Melhor Envio vai cobrar ",
          h("strong", null, brlCentavos(confirmar.precoCentavos)),
          ", mas a cliente pagou",
          " ",
          h("strong", null, brlCentavos(confirmar.pagoCentavos)),
          ". A diferença sai do seu saldo. Gerar mesmo assim?",
          h(
            "div",
            { style: { display: "flex", gap: 8, marginTop: 10 } },
            h(
              "button",
              {
                style: { ...S2.ctaGhost, marginTop: 0, flex: 1, background: t.surface },
                onClick: () => setConfirmar(null),
              },
              "Agora não",
            ),
            h(BotaoAcao, {
              estilo: { ...S2.cta, flex: 1, padding: "13px 10px", fontSize: 15 },
              ocupado: ocupado === "gerar",
              rotulo: "Gerar mesmo assim",
              onClick: () => gerar(true),
            }),
          ),
        ),
      f.status === "pago" &&
        !confirmar &&
        h(
          Fragment,
          null,
          precisaPonto &&
            h(
              "div",
              { style: S2.bloco },
              h("p", { style: S2.blocoTitulo }, "Ponto de postagem"),
              !pontos
                ? h(
                    Fragment,
                    null,
                    h(
                      "p",
                      { style: { ...S2.ajuda, marginTop: 0 } },
                      "Essa transportadora não busca em casa: escolha onde você vai deixar o pacote. A escolha fica salva para os próximos envios dela.",
                    ),
                    h(BotaoAcao, {
                      estilo: S2.ctaGhost,
                      ocupado: ocupado === "pontos",
                      rotulo: "Escolher ponto de postagem",
                      rotuloOcupado: "Buscando os pontos…",
                      onClick: buscarPontos,
                    }),
                  )
                : pontos.agencias.length === 0
                  ? h(
                      "p",
                      { style: S2.ajuda },
                      "A ",
                      pontos.empresa,
                      " não tem ponto de postagem em ",
                      pontos.uf,
                      ". Para este frete, cancele e gere um link novo para a cliente escolher outra transportadora.",
                    )
                  : h(
                      Fragment,
                      null,
                      h(
                        "p",
                        { style: { ...S2.ajuda, marginTop: 0 } },
                        "Pontos da ",
                        pontos.empresa,
                        " em ",
                        pontos.uf,
                        " (",
                        pontos.cidade ? `os de ${pontos.cidade} primeiro` : "confira a cidade em Ajustes",
                        "):",
                      ),
                      h(
                        "div",
                        { style: { maxHeight: 260, overflowY: "auto" } },
                        pontos.agencias.map((a) =>
                          h(
                            "button",
                            {
                              key: a.id,
                              style: {
                                ...S2.ctaGhost,
                                marginTop: 6,
                                textAlign: "left",
                                fontSize: 14,
                                background: pontos.escolhida === a.id ? t.greenSoft : t.surface,
                              },
                              disabled: ocupado === "ponto",
                              onClick: () => escolherPonto(a),
                              "aria-pressed": pontos.escolhida === a.id,
                            },
                            h("strong", null, pontos.escolhida === a.id ? "✓ " : "", a.nome),
                            h("br", null),
                            h(
                              "span",
                              { style: { color: t.inkSoft } },
                              [a.endereco, a.cidade].filter(Boolean).join(" · "),
                            ),
                          ),
                        ),
                      ),
                    ),
            ),
          h(BotaoAcao, {
            estilo: { ...S2.cta, marginTop: 16 },
            ocupado: ocupado === "gerar",
            rotulo: "Gerar etiqueta",
            rotuloOcupado: "Gerando a etiqueta… pode levar um minuto",
            onClick: () => gerar(false),
          }),
          h("p", { style: S2.ajuda }, "Compra a etiqueta no Melhor Envio com o saldo da sua carteira de lá."),
        ),
    );
    const blocoEtiqueta = h(
      Fragment,
      null,
      (f.status === "etiqueta" || f.status === "postado" || f.status === "entregue") &&
        h(
          "div",
          { style: S2.bloco },
          h("p", { style: S2.blocoTitulo }, "Etiqueta e rastreio"),
          r
            ? h(
                Fragment,
                null,
                h(LinhaCopiavel, {
                  texto: r.codigo,
                  onCopiado: (ok) => onFlash(ok ? "Código copiado" : "Não consegui copiar"),
                }),
                h(
                  "p",
                  { style: S2.ajuda },
                  f.status === "entregue"
                    ? `Entregue${r.entregueEm ? ` em ${dataHora(r.entregueEm)}` : ""}.`
                    : f.status === "postado"
                      ? `Postado${r.postadoEm ? ` em ${dataHora(r.postadoEm)}` : ""}.`
                      : "O código só começa a andar depois da postagem.",
                  " ",
                  "A cliente acompanha pelo mesmo link que recebeu.",
                ),
              )
            : h("p", { style: S2.ajuda }, "O código de rastreio ainda não apareceu. Toque em “Sincronizar rastreio”."),
          urlEtiqueta
            ? h(
                Fragment,
                null,
                h(
                  "a",
                  {
                    style: { ...S2.ctaVerde, marginTop: 12 },
                    href: urlEtiqueta,
                    target: "_blank",
                    rel: "noopener noreferrer",
                  },
                  "Abrir etiqueta para imprimir",
                ),
                etq && etq.avisoImpressao && h("p", { style: S2.erro }, etq.avisoImpressao),
              )
            : etiquetaPronta &&
                h(BotaoAcao, {
                  estilo: { ...S2.cta, marginTop: 12 },
                  ocupado: ocupado === "imprimir",
                  rotulo: "Imprimir etiqueta",
                  rotuloOcupado: "Buscando a etiqueta…",
                  onClick: abrirEtiqueta,
                }),
          f.status === "etiqueta" &&
            (f.despachadoEm
              ? h(
                  "p",
                  { style: S2.ajuda },
                  "Entregue à transportadora em ",
                  dataHora(f.despachadoEm),
                  ". A cliente vê “Despachado — aguardando o bip da transportadora” até o Melhor Envio confirmar a postagem.",
                  " ",
                  h("button", { style: S2.linkRose, disabled: !!ocupado, onClick: () => despachar(true) }, "Desfazer"),
                )
              : h(BotaoAcao, {
                  estilo: S2.ctaGhost,
                  ocupado: ocupado === "despachar",
                  rotulo: "Entregue à transportadora",
                  rotuloOcupado: "Marcando…",
                  onClick: () => despachar(false),
                })),
          f.status !== "entregue" &&
            h(BotaoAcao, {
              estilo: S2.ctaGhost,
              ocupado: ocupado === "conferir",
              rotulo: "Sincronizar rastreio",
              rotuloOcupado: "Sincronizando com o Melhor Envio…",
              onClick: conferir,
            }),
          urlRastreio &&
            h(
              "a",
              {
                style: { ...S2.ctaGhost, border: "none" },
                href: urlRastreio,
                target: "_blank",
                rel: "noopener noreferrer",
              },
              "Ver no Melhor Rastreio",
            ),
        ),
    );
    const blocoErro = h(Fragment, null, erro && h("p", { style: S2.erro, role: "alert" }, erro));
    const blocoCancelar = h(
      Fragment,
      null,
      (f.status === "criado" || f.status === "aguardando_pagamento") &&
        h(
          "div",
          { style: { marginTop: 18 } },
          h(ConfirmarDuplo, {
            rotulo: "Cancelar este link",
            rotuloConfirma: "Cancelar o link? A cliente não vai mais conseguir pagar por ele.",
            onConfirma: cancelar,
            ocupado: ocupado === "cancelar",
          }),
        ),
    );
    return h(
      Folha,
      { titulo: f.clienteNome, onClose },
      h(ChipStatus, { cor: s.cor }, s.txt),
      f.alerta && f.alerta.texto && h("div", { style: S2.caixaErro, role: "alert" }, f.alerta.texto),
      f.etiqueta &&
        f.etiqueta.erro &&
        !etiquetaPronta &&
        h("div", { style: S2.caixaErro, role: "alert" }, "Última tentativa de etiqueta: ", f.etiqueta.erro),
      jaPago
        ? h(Fragment, null, blocoGerar, blocoEtiqueta, blocoErro, blocoLink, blocoEntrega, blocoPacote)
        : h(Fragment, null, blocoLink, blocoEntrega, blocoPacote, blocoErro, blocoCancelar),
    );
  }
  function Pendencia({ cred, credErro, config, onAjustes, onConexoes }) {
    let texto = "";
    let acao = null;
    if (credErro) {
      texto = credErro;
      acao = ["Tentar de novo", onConexoes];
    } else if (!config.origemCep) {
      texto = "Falta informar o CEP de onde você envia.";
      acao = ["Abrir Ajustes", onAjustes];
    } else if (cred && !cred.melhorEnvio.configurado) {
      texto = "Falta conectar o Melhor Envio (calcula o frete e faz a etiqueta).";
      acao = ["Abrir Conexões", onConexoes];
    } else if (cred && config.provedorPagamento !== "mercadopago" && !cred.asaas.configurado) {
      texto = "Falta conectar o Asaas (recebe o pagamento no Pix, crédito e débito).";
      acao = ["Abrir Conexões", onConexoes];
    } else if (cred && config.provedorPagamento === "mercadopago" && !cred.mercadoPago.configurado) {
      texto = "Falta conectar o Mercado Pago (cobra o frete no Pix).";
      acao = ["Abrir Conexões", onConexoes];
    } else if (cred && cred.melhorEnvio.escoposFaltando && cred.melhorEnvio.escoposFaltando.length) {
      texto = `O token do Melhor Envio não tem todas as permissões (faltam ${cred.melhorEnvio.escoposFaltando.length}).`;
      acao = ["Ver em Conexões", onConexoes];
    } else if (cred && config.provedorPagamento !== "mercadopago" && !cred.asaas.webhookConfigurado) {
      texto = "Sem o token do aviso do Asaas, o pagamento só é confirmado por consulta (pode demorar até 30 minutos).";
      acao = ["Abrir Conexões", onConexoes];
    } else if (cred && config.provedorPagamento === "mercadopago" && !cred.mercadoPago.webhookConfigurado) {
      texto =
        "Sem a assinatura do aviso do Mercado Pago, o Pix só é confirmado por consulta (pode demorar até 30 minutos).";
      acao = ["Abrir Conexões", onConexoes];
    } else if (cred && !cred.remetenteDocumentoConfigurado) {
      texto = "Falta o CPF ou CNPJ de quem envia (a etiqueta exige).";
      acao = ["Abrir Conexões", onConexoes];
    }
    if (!texto) return null;
    return h(
      "div",
      { style: { padding: "14px 20px 0" } },
      h(
        "div",
        { style: S2.caixaAviso },
        texto,
        " ",
        acao && h("button", { style: { ...S2.linkRose, color: t.amber }, onClick: acao[1] }, acao[0]),
      ),
    );
  }
  function Fretes({ aoPerderLogin, usuario }) {
    const [todos, setFretes] = useState([]);
    const fretes = useMemo(() => todos.filter((f) => f.tipo !== "pecas"), [todos]);
    const [carregou, setCarregou] = useState(false);
    const [semConexao, setSemConexao] = useState(false);
    const [clientes, setClientes] = useState([]);
    const [config, setConfig] = useState(configDoBanco(CONFIG_FRETE_PADRAO));
    const [cred, setCred] = useState(null);
    const [credErro, setCredErro] = useState("");
    const [filtro, setFiltro] = useState("ativos");
    const [folha, setFolha] = useState(null);
    const [secao, setSecao] = useState(() => {
      const h2 = location.hash.replace("#", "");
      return SECOES_DA_LOJA.includes(h2) ? h2 : "fretes";
    });
    useEffect(() => {
      if (location.hash === "#postagens") setFiltro("embalar");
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
      timerToast.current = setTimeout(() => setToast(null), tipo === "pago" ? 6e3 : 2400);
    };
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
              if ((antes === "criado" || antes === "aguardando_pagamento") && f.status === "quitado") {
                flash(`${primeiroNome3(f.clienteNome)} pagou as peças pelo site!`, "pago");
                if (navigator.vibrate) navigator.vibrate(200);
              }
              if ((antes === "criado" || antes === "aguardando_pagamento") && f.status === "pago") {
                flash(
                  `${primeiroNome3(f.clienteNome)} pagou${f.forma === "checkout" ? "" : " o frete"}! Já dá para gerar a etiqueta.`,
                  "pago",
                );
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
    const aoMudar = () => acompanhamento.current && acompanhamento.current.conferirAgora();
    const [sacolinhas, setSacolinhas] = useState(null);
    const [erroSacolinhas, setErroSacolinhas] = useState("");
    const assinaturaFretes = fretes.map((f) => `${f.id}:${f.status}`).join(",");
    useEffect(() => {
      if (secao !== "fretes") return void 0;
      let vivo = true;
      chamar("sacolinhasAtivas")
        .then((r) => vivo && (setSacolinhas(r), setErroSacolinhas("")))
        .catch((e) => vivo && setErroSacolinhas(e.message));
      return () => {
        vivo = false;
      };
    }, [secao, assinaturaFretes]);
    const carregarClientes = () => listarClientes().then(setClientes, (e) => e.semLogin && aoPerderLogin());
    const carregarDados = () =>
      lerDadosDaLive().then(
        (d) => {
          setDados(d);
          setCarregouDados(true);
        },
        (e) => (e.semLogin ? aoPerderLogin() : flash("Não consegui ler as vendas agora.")),
      );
    useEffect(() => {
      if (secao !== "fretes" && secao !== "postagens") carregarDados();
    }, [secao]);
    useEffect(() => {
      const ler = () => statusDaLive().then(setLive, () => {});
      ler();
      const i = setInterval(ler, 6e4);
      return () => clearInterval(i);
    }, []);
    const mudarLive = async (aoVivo) => {
      try {
        setLive(await marcarLive(aoVivo));
        flash(aoVivo ? "Pronto: as clientes veem que você está ao vivo" : "Aviso de live desligado");
      } catch (e) {
        if (e.semLogin) return aoPerderLogin();
        flash(e.message);
      }
      return void 0;
    };
    const marcarPagas = async (c) => {
      const ops = c.abertas.map((v) => ({ col: "vendas", id: v.id, op: "mesclar", dados: { pago: true } }));
      for (let i = 0; i < ops.length; i += 100) await gravarNoApp(ops.slice(i, i + 100));
      await carregarDados();
    };
    useEffect(() => {
      carregarClientes();
      chamar("lerAjustes").then(
        (r) => {
          setConfig(configDoBanco(r));
          const pedido = location.hash.replace("#", "");
          if (pedido === "ajustes" || pedido === "conexoes") {
            setFolha({ tipo: pedido });
            history.replaceState(null, "", location.pathname);
          }
        },
        (e) => (e.semLogin ? aoPerderLogin() : flash("Não consegui abrir os ajustes agora.")),
      );
    }, []);
    const carregarCred = async () => {
      try {
        setCred(await chamar("statusCredenciais"));
        setCredErro("");
      } catch (e) {
        if (e.semLogin) aoPerderLogin();
        else setCredErro(e.message);
      }
    };
    useEffect(() => {
      carregarCred();
    }, []);
    useEffect(() => {
      const i = setInterval(() => setAgora(Date.now()), 3e4);
      return () => clearInterval(i);
    }, []);
    const paraEnviar = fretes.filter((f) => f.status === "pago").length;
    useEffect(() => {
      document.title = paraEnviar ? `(${paraEnviar}) Fretes · Delas pra Elas` : "Fretes · Delas pra Elas";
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
    const aberto = folha && folha.tipo === "detalhe" ? fretes.find((f) => f.id === folha.id) : null;
    const ativo = folha && (folha.tipo === "ajustes" || folha.tipo === "conexoes") ? folha.tipo : secao;
    const irPara = (id, filtroDaLista) => {
      if (id === "ajustes" || id === "conexoes") return setFolha({ tipo: id });
      setFolha(null);
      setSecao(id);
      if (filtroDaLista) setFiltro(FILTRO_ANTIGO[filtroDaLista] || filtroDaLista);
      history.replaceState(null, "", id === "fretes" ? location.pathname : `#${id}`);
      window.scrollTo(0, 0);
      return void 0;
    };
    const devendo = useMemo(
      () => situacaoDasClientes(dados, todos).filter((c) => c.faltaCentavos > 0).length,
      [dados, todos],
    );
    const avisos = {
      fretes: fretes.filter((f) => f.status === "pago" || f.status === "etiqueta").length,
      pagamentos: carregouDados ? devendo : 0,
    };
    const abrirFrete = (id) => setFolha({ tipo: "detalhe", id });
    return h(
      Moldura,
      { pagina: "fretes", ativo, usuario, avisos, aoNavegar: irPara },
      h(
        "div",
        { style: S2.screen },
        h(
          "div",
          { class: "painel-pagina", style: S2.frame },
          h(
            "div",
            { style: S2.header },
            h(
              "div",
              { class: "so-celular", style: S2.brandRow },
              h("span", { style: S2.brand }, "Delas para Elas"),
              h("a", { style: { ...S2.linkBtn, textDecoration: "none" }, href: "/" }, "‹ Voltar ao app"),
            ),
            h("h1", { style: S2.titulo }, TITULOS_DA_LOJA[secao]),
            h(
              "div",
              { class: "so-celular", style: { display: "flex", gap: 18 } },
              h(
                "button",
                { style: { ...S2.linkRose, padding: "4px 0" }, onClick: () => setFolha({ tipo: "ajustes" }) },
                "Ajustes",
              ),
              h(
                "button",
                { style: { ...S2.linkRose, padding: "4px 0" }, onClick: () => setFolha({ tipo: "conexoes" }) },
                "Conexões",
              ),
            ),
          ),
          h(
            "div",
            {
              class: "so-celular",
              style: { ...S2.chips, paddingTop: 10 },
              role: "tablist",
              "aria-label": "Seções da loja",
            },
            SECOES_DA_LOJA.map((id) =>
              h(
                "button",
                {
                  key: id,
                  role: "tab",
                  "aria-selected": secao === id,
                  style: { ...S2.secaoAba, ...(secao === id ? S2.secaoAbaOn : {}) },
                  onClick: () => irPara(id),
                },
                TITULOS_DA_LOJA[id],
                avisos[id] ? ` · ${avisos[id]}` : "",
              ),
            ),
          ),
          h(Pendencia, {
            cred,
            credErro,
            config,
            onAjustes: () => setFolha({ tipo: "ajustes" }),
            onConexoes: () => (credErro ? carregarCred() : setFolha({ tipo: "conexoes" })),
          }),
          semConexao &&
            h(
              "div",
              { style: { ...S2.caixaAviso, margin: "12px 20px 0" }, role: "status" },
              "Sem conexão com o servidor agora. Tentando de novo…",
            ),
          secao === "painel" &&
            h(PainelLoja, { fretes, dados, carregouDados, live, onLive: mudarLive, irPara, abrirFrete, agora }),
          secao === "pagamentos" &&
            h(Pagamentos, {
              dados,
              fretes: todos,
              carregouDados,
              config,
              onCriarLink: (c) => {
                carregarClientes();
                setFolha({ tipo: "novo", cliente: c });
              },
              onMarcarPagas: marcarPagas,
              onFlash: flash,
            }),
          secao === "relatorios" && h(Relatorios, { dados, fretes: todos, carregouDados, agora }),
          secao === "fretes" &&
            h(
              Fragment,
              null,
              h(ListaDaSemana, {
                fretes,
                ligada: !!(config.central && config.central.listaSemanal),
                agora,
                onFlash: flash,
                abrirFrete,
                irParaAjustes: () => setFolha({ tipo: "ajustes" }),
              }),
              h(
                "div",
                { style: S2.esteira, role: "tablist", "aria-label": "Etapas" },
                ESTEIRA.map(([id, nome, ajuda], i) =>
                  h(
                    "button",
                    {
                      key: id,
                      role: "tab",
                      "aria-selected": filtro === id,
                      style: { ...S2.etapa, ...(filtro === id ? S2.etapaOn : {}) },
                      onClick: () => setFiltro(filtro === id ? "ativos" : id),
                    },
                    h("span", { style: S2.etapaNumero }, contagem[id] || 0),
                    h("span", { style: S2.etapaNome }, nome),
                    h("span", { style: S2.etapaAjuda }, ajuda),
                    i < ESTEIRA.length - 1 && h("span", { style: S2.etapaSeta, "aria-hidden": "true" }, "›"),
                  ),
                ),
              ),
              h(
                "div",
                { style: S2.chips, role: "tablist", "aria-label": "Filtro" },
                [FILTROS[0], FILTROS[FILTROS.length - 1]].map(([id, nome]) =>
                  h(
                    "button",
                    {
                      key: id,
                      style: { ...S2.chip, ...(filtro === id ? S2.chipOn : {}) },
                      onClick: () => setFiltro(id),
                      "aria-pressed": filtro === id,
                    },
                    nome,
                    " ",
                    contagem[id] ? `· ${contagem[id]}` : "",
                  ),
                ),
              ),
              h(
                "div",
                { style: S2.list },
                filtro === "sacolinhas"
                  ? h(SacolinhasAtivas, { dados: sacolinhas, erro: erroSacolinhas })
                  : filtro === "embalar" && carregou && visiveis.length > 0
                    ? h(
                        "div",
                        { style: { padding: "0 20px" } },
                        visiveis.map((f) =>
                          h(CartaoEmbalar, {
                            key: f.id,
                            f,
                            situacao: situacao(f, agora),
                            onAbrir: abrirFrete,
                            onFlash: flash,
                            aoMudar,
                          }),
                        ),
                      )
                    : !carregou
                      ? h("div", { style: S2.empty }, h("p", { style: S2.emptyTxt }, "Carregando…"))
                      : visiveis.length === 0
                        ? h(
                            "div",
                            { style: S2.empty },
                            h(
                              "p",
                              { style: S2.emptyTitle },
                              fretes.length === 0 ? "Nenhum frete ainda" : "Nada por aqui",
                            ),
                            h(
                              "p",
                              { style: S2.emptyTxt },
                              fretes.length === 0
                                ? "Toque em “Novo frete”, escolha a cliente, a caixa e o peso. O link para ela pagar o frete aparece em seguida."
                                : "Nenhum frete nesta lista agora.",
                            ),
                          )
                        : filtro === "ativos"
                          ? GRUPOS_ANDAMENTO.map(([status, titulo]) => {
                              const lista = visiveis.filter((f) => f.status === status);
                              if (!lista.length) return null;
                              return h(
                                "section",
                                { key: status, "aria-label": titulo },
                                h(
                                  "h2",
                                  { style: S2.grupoTitulo },
                                  titulo,
                                  " ",
                                  h("span", { style: S2.grupoConta }, lista.length),
                                ),
                                lista.map((f) => h(CartaoFrete, { key: f.id, f, agora, onAbrir: abrirFrete })),
                              );
                            })
                          : visiveis.map((f) => h(CartaoFrete, { key: f.id, f, agora, onAbrir: abrirFrete })),
              ),
            ),
          secao !== "relatorios" &&
            h(
              "div",
              { class: "painel-doca", style: S2.dock },
              h(
                "button",
                {
                  style: S2.cta,
                  onClick: () => {
                    carregarClientes();
                    setFolha({ tipo: "novo" });
                  },
                },
                "Novo frete",
              ),
            ),
          folha &&
            folha.tipo === "novo" &&
            h(SheetNovo, {
              clientes,
              config,
              clienteInicial: folha.cliente,
              onClose: () => setFolha(null),
              onFlash: flash,
              aoMudar,
            }),
          folha &&
            folha.tipo === "detalhe" &&
            h(SheetDetalhe, { f: aberto, config, onClose: () => setFolha(null), onFlash: flash, aoMudar }),
          folha &&
            folha.tipo === "ajustes" &&
            h(SheetAjustes, {
              config,
              onClose: () => setFolha(null),
              onFlash: flash,
              onSalvo: (salvo) => setConfig(configDoBanco(salvo)),
              aoPerderLogin,
            }),
          folha &&
            folha.tipo === "conexoes" &&
            h(SheetConexoes, {
              config,
              cred,
              onClose: () => {
                setFolha(null);
                carregarCred();
              },
              onCred: setCred,
              onFlash: flash,
            }),
          toast &&
            h(
              "div",
              { style: { ...S2.toast, ...(toast.tipo === "pago" ? S2.toastPago : {}) }, role: "status" },
              toast.texto,
            ),
        ),
      ),
    );
  }
  function TelaAviso({ titulo, children, acao }) {
    return h(
      "div",
      { style: { ...S2.screen, display: "flex", alignItems: "center", justifyContent: "center", padding: 24 } },
      h(
        "div",
        { style: { width: "100%", maxWidth: 340 } },
        h(
          "div",
          {
            style: {
              fontFamily: display,
              fontWeight: 600,
              fontSize: 34,
              lineHeight: 1.1,
              color: t.ink,
              marginBottom: 8,
            },
          },
          titulo,
        ),
        h(
          "p",
          { style: { fontFamily: sans, fontSize: 15, color: t.inkSoft, lineHeight: 1.5, margin: "0 0 24px" } },
          children,
        ),
        acao || h("a", { style: S2.cta, href: "/" }, "Ir para o app da live"),
      ),
    );
  }
  function Root() {
    const [tela, setTela] = useState({ nome: "abrindo" });
    const verificar = () => {
      setTela({ nome: "abrindo" });
      quemSou().then(
        (r) =>
          setTela({
            nome: !r.usuario ? "sem-login" : r.usuario.papel !== "dono" ? "so-dona" : "ok",
            usuario: r.usuario,
          }),
        (e) => setTela({ nome: "falha", mensagem: e.message }),
      );
    };
    useEffect(verificar, []);
    switch (tela.nome) {
      case "abrindo":
        return h(
          "div",
          { style: { ...S2.screen, display: "flex", alignItems: "center", justifyContent: "center" } },
          h("p", { style: { color: t.inkSoft, fontSize: 15 } }, "Abrindo…"),
        );
      case "falha":
        return h(
          TelaAviso,
          {
            titulo: "Fretes",
            acao: h("button", { style: S2.cta, onClick: verificar }, "Tentar de novo"),
          },
          tela.mensagem,
        );
      case "sem-login":
        return h(
          TelaAviso,
          { titulo: "Fretes" },
          tela.expirou
            ? "Sua sessão acabou. Entre de novo no app da live e depois volte aqui."
            : "Para ver os fretes, entre primeiro no app da live. Depois é só voltar aqui.",
        );
      case "so-dona":
        return h(
          TelaAviso,
          { titulo: "Fretes" },
          "Só a dona do brechó abre esta tela. Quem é da equipe usa o app da live.",
        );
      default:
        return h(Fretes, { usuario: tela.usuario, aoPerderLogin: () => setTela({ nome: "sem-login", expirou: true }) });
    }
  }
  carregarFontes();
  createRoot(document.getElementById("app")).render(h(Root, null));
})();
