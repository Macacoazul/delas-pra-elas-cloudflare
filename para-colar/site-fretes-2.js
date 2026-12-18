/**
 * Delas pra Elas — site-fretes-2.js
 * Parte do site, guardada como texto: o código da tela de Fretes — parte 2 de 4 do arquivo /fretes.js.
 *
 * Arquivo gerado por "npm run colar" (o texto de verdade fica nas pastas src/, app/ e site/ do projeto).
 * Cole o arquivo INTEIRO, num arquivo com o nome site-fretes-2.js no editor do Cloudflare. Não precisa mudar nada nele.
 *
 * O texto de cada página fica entre crases. As barras invertidas que aparecem antes de crases e de ${ são só o jeito
 * de escrever esse texto aqui dentro: o Worker entrega a página sem elas, igual ao arquivo da pasta site/.
 * "etag" é o código de verificação da página inteira (/api/saude confere se o texto colado bate com ele).
 */
export default {
  "/fretes.js": {
    tipo: "text/javascript; charset=utf-8",
    etag: "b2a9548aa74290da",
    parte: 2,
    de: 4,
    corpo: `      }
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
      .split(/\\s+/)[0] || "";
  var plural = (n, um, varios) => \`\${n} \${n === 1 ? um : varios}\`;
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
      border: \`1px solid \${t.line}\`,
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
      borderBottom: \`1px solid \${t.line}\`,
      fontSize: 15,
    },
    tabela: { width: "100%", borderCollapse: "collapse", fontSize: 14.5, marginTop: 6 },
    th: {
      textAlign: "left",
      fontWeight: 500,
      color: t.inkSoft,
      fontSize: 13,
      padding: "8px 8px 8px 0",
      borderBottom: \`1px solid \${t.line}\`,
    },
    td: { padding: "10px 8px 10px 0", borderBottom: \`1px solid \${t.line}\`, color: t.ink },
    caixaLive: {
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 14,
      flexWrap: "wrap",
      background: t.surface,
      border: \`1px solid \${t.line}\`,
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
      boxShadow: ligada ? \`0 0 0 4px \${t.redSoft}\` : "none",
    }),
    botaoPequeno: {
      background: t.surface,
      border: \`1px solid \${t.line}\`,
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
      if (["pago", "etiqueta", "postado", "entregue"].includes(f.status)) c.fretesPagos += 1;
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
      .map((v) => \`• \${v.peca} — \${brl(Number(v.valor))}\`);
    if (c.brindeCentavos) linhas.push(\`• Brinde — desconto de \${brlCentavos(c.brindeCentavos)}\`);
    const central = site ? \`\${site.replace(/\\/+$/, "")}/minha-central\` : "";
    return [
      \`Oi, \${primeiroNome(c.cliente.nome)}! Suas peças da Delas para Elas:\`,
      ...linhas,
      \`Total das peças: \${brlCentavos(c.faltaCentavos)}\`,
      central
        ? \`Para pagar e escolher o frete, entre na sua central com o seu e-mail: \${central}\`
        : "Me avise para eu mandar o link de pagamento com o frete.",
    ].join("\\n");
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
            ? \`Ligado às \${new Date(live.desde).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}. Some sozinho depois de 6 horas.\`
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
          detalhe: \`\${paraEtiqueta.length} sem etiqueta, \${paraPostar.length} para postar\`,
          onClick: () => irPara("postagens"),
        }),
        h(Numero, {
          rotulo: "A caminho",
          valor: caminho.length,
          detalhe: "postados, ainda não entregues",
          onClick: () => irPara("postagens"),
        }),
        h(Numero, {
          rotulo: \`Vendido em \${MESES[Number(mes.slice(5)) - 1]}\`,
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
      ? {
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
        onFlash(\`\${primeiroNome(c.cliente.nome)}: peças marcadas como pagas\`);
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
              ? \`\${plural(c.abertas.length, "peça em aberto", "peças em aberto")}, última live \${diaMes(c.ultima)}\`
              : \`última compra \${diaMes(c.ultima)}\`,
            c.brindeCentavos ? \`, brinde de \${brlCentavos(c.brindeCentavos)}\` : "",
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
                    rotulo: \`Confirmar: \${plural(c.abertas.length, "peça paga", "peças pagas")}\`,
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
          ? \`\${brlCentavos(totalFalta)} em peças esperando pagamento, de \${plural(contagem.falta, "cliente", "clientes")}.\`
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
            contagem[id] ? \`· \${contagem[id]}\` : "",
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
  var GRUPOS_POSTAGEM = [
    ["pago", "Falta gerar a etiqueta", "Pagaram o frete: gere a etiqueta e separe o pacote."],
    ["etiqueta", "Falta postar", "Etiqueta pronta: é só levar à agência ou esperar a coleta."],
    ["postado", "A caminho", "Já postados; o rastreio atualiza sozinho."],
    ["entregue", "Entregues", "Os últimos 30 dias."],
  ];
  function Postagens({ fretes, agora, cartao, abrirFrete }) {
    const Cartao = cartao;
    const limite = agora - 30 * 864e5;
    return h(
      "div",
      { style: S2.list },
      GRUPOS_POSTAGEM.map(([status, titulo, ajuda]) => {
        const lista = fretes.filter(
          (f) => f.status === status && (status !== "entregue" || (f.atualizadoEm || f.criadoEm) > limite),
        );
        return h(
          "section",
          { key: status, "aria-label": titulo },
          h(
            "h2",
            { style: { ...E.secao, marginTop: status === "pago" ? 6 : 26 } },
            titulo,
            " ",
            h(
              "span",
              { style: { fontFamily: "inherit", fontSize: 15, color: t.inkFaint, fontWeight: 400 } },
              lista.length,
            ),
          ),
          h("p", { style: { ...E.subtitulo, fontSize: 13.5 } }, ajuda),
          lista.length
            ? lista.map((f) => h(Cartao, { key: f.id, f, agora, onAbrir: abrirFrete }))
            : h("p", { style: { ...E.subtitulo, color: t.inkFaint } }, "Nenhum."),
        );
      }),
    );
  }
  function baixarCsv(texto, nome) {
    const url = URL.createObjectURL(new Blob(["\\uFEFF" + texto], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = nome;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1e3);
  }
  function Relatorios({ dados, fretes, carregouDados, agora }) {
    const [mes, setMes] = useState(() => new Date(agora - 3 * 36e5).toISOString().slice(0, 7));
    const andar = (n) => {
      const [a, m2] = mes.split("-").map(Number);
      const d = new Date(Date.UTC(a, m2 - 1 + n, 1));
      setMes(d.toISOString().slice(0, 7));
    };
    const r = useMemo(() => {
      const vendas = (dados.vendas || []).filter((v) => v.data && v.data.startsWith(mes));
      const pecas = vendas.filter((v) => !v.brinde && Number(v.valor) > 0);
      const vendido = pecas.reduce((x, v) => x + centavos(v.valor), 0);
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
      for (const v of pecas) porCliente.set(v.clienteId, (porCliente.get(v.clienteId) || 0) + centavos(v.valor));
      const top = [...porCliente.entries()]
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .map(([id, total]) => ({ nome: (clientes.get(id) || {}).nome || "(apagada)", total }));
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
      const pagos = fretes.filter((f) => ["pago", "etiqueta", "postado", "entregue"].includes(f.status) && doMes(f));
      const freteCobrado = pagos.reduce((x, f) => x + ((f.servico && f.servico.precoCentavos) || 0), 0);
      const online = pagos.reduce((x, f) => x + ((f.pagamento && f.pagamento.valorCentavos) || 0), 0);
      return {
        vendas,
        vendido,
        recebido,
        brindes,
        compradoras: compradoras.size,
        novas,
        pecas: pecas.length,
        ticket: compradoras.size ? Math.round(vendido / compradoras.size) : 0,
        lives: [...porLive.values()].sort((a, b) => b.data.localeCompare(a.data)),
        top,
        farm: [...farm.values()].sort((a, b) => b.n - a.n),
        pagos: pagos.length,
        freteCobrado,
        online,
      };
    }, [dados, fretes, mes]);
    const [ano, m] = mes.split("-");
    const nomeMes = \`\${MESES[Number(m) - 1]} de \${ano}\`;
    const atual = mes >= new Date(agora - 3 * 36e5).toISOString().slice(0, 7);
    return h(
      "div",
      { style: E.pagina },
      h(
        "div",
        { style: { display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 4 } },
        h(
          "button",
          { style: { ...S2.linkBtn, fontSize: 22 }, onClick: () => andar(-1), "aria-label": "Mês anterior" },
          "‹",
        ),
        h(
          "span",
          { style: { fontFamily: display, fontWeight: 600, fontSize: 24, textTransform: "capitalize" } },
          nomeMes,
        ),
        h(
          "button",
          {
            style: { ...S2.linkBtn, fontSize: 22, opacity: atual ? 0.25 : 1 },
            disabled: atual,
            onClick: () => andar(1),
            "aria-label": "Próximo mês",
          },
          "›",
        ),
      ),
      !carregouDados
        ? h("p", { style: E.subtitulo }, "Carregando as vendas…")
        : h(
            Fragment,
            null,
            h(
              "div",
              { style: E.grade },
              h(Numero, {
                rotulo: "Vendido",
                valor: brlCentavos(r.vendido),
                detalhe: \`\${plural(r.pecas, "peça", "peças")} em \${plural(r.lives.length, "live", "lives")}\`,
              }),
              h(Numero, {
                rotulo: "Já pago",
                valor: brlCentavos(r.recebido),
                detalhe: \`falta \${brlCentavos(r.vendido - r.recebido)}\`,
              }),
              h(Numero, {
                rotulo: "Clientes que compraram",
                valor: r.compradoras,
                detalhe: \`\${plural(r.novas, "nova", "novas")}, gasto médio \${brlCentavos(r.ticket)}\`,
              }),
              h(Numero, {
                rotulo: "Pagos pelo site",
                valor: brlCentavos(r.online),
                detalhe: \`\${plural(r.pagos, "pacote", "pacotes")}, \${brlCentavos(r.freteCobrado)} de frete\`,
              }),
              h(Numero, { rotulo: "Brindes dados", valor: brlCentavos(r.brindes), detalhe: "em desconto" }),
            ),
            h("h2", { style: E.secao }, "Lives do mês"),
            r.lives.length
              ? h(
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
                )
              : h("p", { style: E.subtitulo }, "Nenhuma venda neste mês."),
            r.top.length > 0 &&
              h(
                Fragment,
                null,
                h("h2", { style: E.secao }, "Quem mais comprou"),
                r.top.map((c, i) =>
                  h("div", { key: i, style: E.linha }, h("span", null, c.nome), h("span", null, brlCentavos(c.total))),
                ),
              ),
            r.farm.length > 0 &&
              h(
                Fragment,
                null,
                h("h2", { style: E.secao }, "Farm: estampas vendidas"),
                r.farm.map((e, i) =>
                  h(
                    "div",
                    { key: i, style: E.linha },
                    h("span", null, e.nome),
                    h("span", null, plural(e.n, "peça", "peças"), " · ", brlCentavos(e.total)),
                  ),
                ),
              ),
            r.vendas.length > 0 &&
              h(
                "button",
                {
                  style: { ...S2.ctaGhost, marginTop: 22 },
                  onClick: () => baixarCsv(csvVendas(r.vendas, dados.clientes || []), \`vendas-\${mes}.csv\`),
                },
                "Baixar a planilha de ",
                MESES[Number(m) - 1],
              ),
          ),
      h("div", { style: { height: 40 } }),
    );
  }

  // app/fretes/ajustes.jsx
  var mascaraCep = (v) => {
    const d = soDigitos(v).slice(0, 8);
    return d.length > 5 ? \`\${d.slice(0, 5)}-\${d.slice(5)}\` : d;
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
    /^(https:\\/\\/[A-Za-z0-9.-]+|http:\\/\\/(localhost|127\\.0\\.0\\.1|192\\.168\\.\\d{1,3}\\.\\d{1,3}|10\\.\\d{1,3}\\.\\d{1,3}\\.\\d{1,3}|172\\.(1[6-9]|2\\d|3[01])\\.\\d{1,3}\\.\\d{1,3}))(:\\d+)?$/;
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
            border: \`1.5px solid \${ligado ? t.rose : t.line}\`,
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
            id: \`c\${Date.now().toString(36)}\`,
            nome: \`Caixa \${x.caixas.length + 1}\`,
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
      : [...HORAS_PIX, [d.pixMin, \`\${Math.round(d.pixMin / 60)} horas\`]].sort((a, b) => a[0] - b[0]);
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
        if (!medidasOk) return setErro(\`Caixa “\${c.nome || i + 1}”: confira as medidas (cada uma entre 0,5 e 105 cm).\`);
        caixas.push({ id: c.id, nome: (c.nome || "").trim() || \`Caixa \${i + 1}\`, altura, largura, comprimento });
      }
      const transportadoras = d.transportadoras
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      if (!transportadoras.length) return setErro("Escreva ao menos uma transportadora (ex.: Correios, Jadlog).");
      const site = d.siteUrl.trim().replace(/\\/+$/, "");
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
        !/^(?:[^<>@\\r\\n"]{1,60} <[^\\s@<>]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}>|[^\\s@<>]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,})$/.test(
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
              style: { borderTop: i ? \`1px solid \${t.line}\` : "none", paddingTop: i ? 12 : 0, marginTop: i ? 12 : 0 },
            },
            h("input", {
              style: S2.input,
              value: c.nome,
              placeholder: "Nome da caixa",
              onChange: (e) => mudarCaixa(i, "nome", e.target.value),
              "aria-label": \`Nome da caixa \${i + 1}\`,
            }),
            h(
              "div",
              { style: { display: "flex", gap: 8, marginTop: 8 } },
              [
                ["comprimento", "Comprim. (cm)"],
                ["largura", "Largura (cm)"],
                ["altura", "Altura (cm)"],
`,
  },
};
