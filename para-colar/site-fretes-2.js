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
    etag: "c0cb1eee6f139322",
    parte: 2,
    de: 4,
    corpo: `      border: "none",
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
          onClick: () => irPara("fretes", paraEtiqueta.length ? "etiqueta" : "postar"),
        }),
        h(Numero, {
          rotulo: "A caminho",
          valor: caminho.length,
          detalhe: "postados, ainda não entregues",
          onClick: () => irPara("fretes", "caminho"),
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
        { viewBox: \`0 0 \${larg} \${alt}\`, width: larg, height: alt, role: "img", "aria-label": "Vendas por live" },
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
              \`Live \${diaMes(l.data)}: \${brlCentavos(l.total)} (\${brlCentavos(l.total - l.aberto)} pago)\`,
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
              border: \`1px solid \${t.gold}\`,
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
        strokeDasharray: \`\${c * p} \${c}\`,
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
            width: \`\${Math.max(3, (valor / Math.max(1, max)) * 100)}%\`,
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
      \`\${v >= 0 ? "▲" : "▼"} \${Math.abs(v)}% em relação ao mês anterior\`,
    );
  }
  var cartao = {
    background: t.surface,
    border: \`1px solid \${t.line}\`,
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
    const nomeMes = \`\${nomeDoMes[0].toUpperCase()}\${nomeDoMes.slice(1)} de \${ano}\`;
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
                    r.brindes ? \`\${brlCentavos(r.brindes)} em brindes\` : "nenhum brinde",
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
                      nome: \`\${i + 1}. \${c.nome}\`,
                      valor: c.total,
                      max: r.top[0].total,
                      detalhe: \`\${brlCentavos(c.total)} · \${plural(c.n, "peça", "peças")}\`,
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
                        detalhe: \`\${plural(e.n, "peça", "peças")} · \${brlCentavos(e.total)}\`,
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
                    onClick: () => baixarCsv(csvVendas(r.vendas, dados.clientes || []), \`vendas-\${mes}.csv\`),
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
                    "aria-label": \`\${rot} da caixa \${i + 1}\`,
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
                h("option", { key: n, value: String(n) }, n === 1 ? "Só à vista" : \`\${n}x\`),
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
        d.siteUrl.trim().replace(/\\/+$/, "") !== window.location.origin &&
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
`,
  },
};
