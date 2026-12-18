/**
 * Delas pra Elas — site-fretes-3.js
 * Parte do site, guardada como texto: o código da tela de Fretes — parte 3 de 3 do arquivo /fretes.js.
 *
 * Arquivo gerado por "npm run colar" (o texto de verdade fica nas pastas src/, app/ e site/ do projeto).
 * Cole o arquivo INTEIRO, num arquivo com o nome site-fretes-3.js no editor do Cloudflare. Não precisa mudar nada nele.
 *
 * O texto de cada página fica entre crases. As barras invertidas que aparecem antes de crases e de ${ são só o jeito
 * de escrever esse texto aqui dentro: o Worker entrega a página sem elas, igual ao arquivo da pasta site/.
 * "etag" é o código de verificação da página inteira (/api/saude confere se o texto colado bate com ele).
 */
export default {
  "/fretes.js": {
    tipo: "text/javascript; charset=utf-8",
    etag: "10ec7ae3fbbfccc0",
    parte: 3,
    de: 3,
    corpo: `      [0, 45, 90, 135, 180, 225, 270, 315].map((a) => h("path", { key: a, d: PETALA, transform: \`rotate(\${a})\` })),
      h("circle", { r: "8", class: "miolo" }),
      h("circle", { r: "4", class: "centro" }),
    );
  }
  var ICONES = {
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
        { id: "fretes", nome: "Fretes", icone: "fretes", href: "/fretes.html", pagina: "fretes" },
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
                { key: g.grupo, class: "painel-grupo" },
                h("p", { class: "painel-grupo-nome" }, g.grupo),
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
  var primeiroNome = (s) =>
    String(s || "")
      .trim()
      .split(/\\s+/)[0] || "";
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
        return { txt: "Etiqueta pronta · falta postar", cor: "green" };
      case "postado":
        return { txt: "Postado · a caminho", cor: "neutral" };
      case "entregue":
        return { txt: "Entregue", cor: "neutral" };
      case "cancelado":
        return { txt: "Cancelado", cor: "neutral" };
      default:
        return { txt: f.status || "—", cor: "neutral" };
    }
  }
  var FILTROS = [
    ["ativos", "Ativos", (f) => f.status !== "entregue" && f.status !== "cancelado"],
    ["aguardando", "Aguardando", (f) => f.status === "criado" || f.status === "aguardando_pagamento"],
    ["enviar", "Para enviar", (f) => f.status === "pago" || f.status === "etiqueta"],
    ["caminho", "A caminho", (f) => f.status === "postado"],
    ["todos", "Todos", () => true],
  ];
  function textoPagamento(f, agora) {
    const p = f.pagamento;
    if (!p) return f.status === "cancelado" ? "—" : "A cliente ainda não escolheu o frete";
    if (p.status === "approved") return \`Pago em \${dataHora(p.pagoEm)}\`;
    if (p.status === "pending") {
      const nome = p.tipo === "checkout" ? "o pagamento" : "o Pix";
      return p.expiraEm > agora
        ? \`Aguardando \${nome} (vale até \${dataHora(p.expiraEm)})\`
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
    const pacote = f.caixa ? \`\${f.caixa.nome} · \${pesoTexto(f.pesoKg)}\` : "";
    const destino = f.cidade ? \`\${f.cidade}/\${f.uf}\` : "";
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
            [pacote, destino, f.servico ? \`\${f.servico.empresa} \${f.servico.nome}\` : ""].filter(Boolean).join(" · "),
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
  function SheetNovo({ clientes, config, onClose, onFlash, aoMudar }) {
    const [nome, setNome] = useState("");
    const [cliente, setCliente] = useState(null);
    const [wpp, setWpp] = useState("");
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
      const mensagem = preencher(config.mensagemLink, { nome: primeiroNome(criado.nome), link });
      return h(
        Folha,
        { titulo: "Link pronto", onClose },
        h(
          "p",
          { style: { ...S2.subtitulo, lineHeight: 1.5 } },
          "Envie para ",
          h("strong", null, primeiroNome(criado.nome)),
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
              ? \`\${marcadas.length} peça(s) · \${brl(totalPecas)}. A cliente paga isso + o frete de uma vez, e as peças são marcadas como pagas sozinhas quando o pagamento cair.\`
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
    const nome = primeiroNome(f.clienteNome);
    const link = linkDoFrete(config, f.token);
    const s = situacao(f, agora);
    const r = f.rastreio && f.rastreio.codigo ? f.rastreio : null;
    const etiquetaPronta = f.etiqueta && f.etiqueta.etapa === "gerada";
    const servicoTxt = f.servico ? \`\${f.servico.empresa} \${f.servico.nome}\` : "";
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
          nome: \`\${a.nome} — \${a.endereco}\${a.cidade ? \` (\${a.cidade})\` : ""}\`,
        });
        setPontos({ ...pontos, escolhida: a.id });
        onFlash("Ponto de postagem salvo. Agora gere a etiqueta.");
      });
    const abrirEtiqueta = () =>
      rodar("imprimir", async () => {
        const resp = await chamar("urlEtiqueta", { freteId: f.id });
        setEtq({ url: resp.url, avisoImpressao: "", codigo: r ? r.codigo : "" });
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
      ? \`Oi \${nome}! Seu pedido foi enviado 🎉
\${servicoTxt ? \`\${servicoTxt} · \` : ""}código de rastreio: \${r.codigo}
Acompanhe aqui: \${link}\`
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
              ? \`\${f.caixa.nome} · \${num(f.caixa.comprimento)}×\${num(f.caixa.largura)}×\${num(f.caixa.altura)} cm\`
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
              ? \`\${f.cidade}/\${f.uf}\${f.cep ? \` · CEP \${String(f.cep).replace(/^(\\d{5})(\\d{3})$/, "$1-$2")}\` : ""}\`
              : "",
          ],
          ["Frete", servicoTxt],
          ["Prazo", f.servico && f.servico.prazoDias ? \`até \${f.servico.prazoDias} dias úteis\` : ""],
          ["Valor do frete", f.servico ? brlCentavos(f.servico.precoCentavos) : ""],
          [
            "Peças",
            Array.isArray(f.pecas) && f.pecas.length
              ? \`\${f.pecas.map((x) => x.nome).join(", ")} · \${brlCentavos(f.pecasCentavos)}\`
              : "",
          ],
          [
            "Brinde",
            f.descontoCentavos
              ? \`\${(f.brindes || []).map((b) => b.nome).join(", ")} · desconto de \${brlCentavos(f.descontoCentavos)}\`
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
                        pontos.cidade ? \`os de \${pontos.cidade} primeiro\` : "confira a cidade em Ajustes",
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
                    ? \`Entregue\${r.entregueEm ? \` em \${dataHora(r.entregueEm)}\` : ""}.\`
                    : f.status === "postado"
                      ? \`Postado\${r.postadoEm ? \` em \${dataHora(r.postadoEm)}\` : ""}.\`
                      : "O código só começa a andar depois da postagem.",
                  " ",
                  "A cliente acompanha pelo mesmo link que recebeu.",
                ),
              )
            : h("p", { style: S2.ajuda }, "O código de rastreio ainda não apareceu. Toque em “Atualizar rastreio”."),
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
          f.status !== "entregue" &&
            h(BotaoAcao, {
              estilo: S2.ctaGhost,
              ocupado: ocupado === "conferir",
              rotulo: "Atualizar rastreio",
              rotuloOcupado: "Atualizando…",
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
      texto = \`O token do Melhor Envio não tem todas as permissões (faltam \${cred.melhorEnvio.escoposFaltando.length}).\`;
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
    const [fretes, setFretes] = useState([]);
    const [carregou, setCarregou] = useState(false);
    const [semConexao, setSemConexao] = useState(false);
    const [clientes, setClientes] = useState([]);
    const [config, setConfig] = useState(configDoBanco(CONFIG_FRETE_PADRAO));
    const [cred, setCred] = useState(null);
    const [credErro, setCredErro] = useState("");
    const [filtro, setFiltro] = useState("ativos");
    const [folha, setFolha] = useState(null);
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
              if ((antes === "criado" || antes === "aguardando_pagamento") && f.status === "pago") {
                flash(
                  \`\${primeiroNome(f.clienteNome)} pagou\${f.forma === "checkout" ? "" : " o frete"}! Já dá para gerar a etiqueta.\`,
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
    const carregarClientes = () => listarClientes().then(setClientes, (e) => e.semLogin && aoPerderLogin());
    useEffect(() => {
      carregarClientes();
      chamar("lerAjustes").then(
        (r) => {
          setConfig(configDoBanco(r));
          const pedido = location.hash.replace("#", "");
          if (pedido === "ajustes" || pedido === "conexoes") setFolha({ tipo: pedido });
          if (location.hash) history.replaceState(null, "", location.pathname);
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
      document.title = paraEnviar ? \`(\${paraEnviar}) Fretes · Delas pra Elas\` : "Fretes · Delas pra Elas";
    }, [paraEnviar]);
    const contagem = useMemo(() => {
      const m = {};
      FILTROS.forEach(([id, , fn]) => {
        m[id] = fretes.filter(fn).length;
      });
      return m;
    }, [fretes]);
    const visiveis = useMemo(() => {
      const fn = FILTROS.find((x) => x[0] === filtro)[2];
      return fretes.filter(fn);
    }, [fretes, filtro]);
    const aberto = folha && folha.tipo === "detalhe" ? fretes.find((f) => f.id === folha.id) : null;
    const secao = folha && (folha.tipo === "ajustes" || folha.tipo === "conexoes") ? folha.tipo : "fretes";
    const navegar = (id) => setFolha(id === "fretes" ? null : { tipo: id });
    return h(
      Moldura,
      { pagina: "fretes", ativo: secao, usuario, avisos: { fretes: paraEnviar }, aoNavegar: navegar },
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
            h("h1", { style: S2.titulo }, "Fretes"),
            h(
              "div",
              { style: { display: "flex", gap: 18 } },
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
          h(
            "div",
            { style: S2.chips, role: "tablist", "aria-label": "Filtro" },
            FILTROS.map(([id, nome]) =>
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
            !carregou
              ? h("div", { style: S2.empty }, h("p", { style: S2.emptyTxt }, "Carregando…"))
              : visiveis.length === 0
                ? h(
                    "div",
                    { style: S2.empty },
                    h("p", { style: S2.emptyTitle }, fretes.length === 0 ? "Nenhum frete ainda" : "Nada por aqui"),
                    h(
                      "p",
                      { style: S2.emptyTxt },
                      fretes.length === 0
                        ? "Toque em “Novo frete”, escolha a cliente, a caixa e o peso. O link para ela pagar o frete aparece em seguida."
                        : "Nenhum frete nesta lista agora.",
                    ),
                  )
                : visiveis.map((f) =>
                    h(CartaoFrete, { key: f.id, f, agora, onAbrir: (id) => setFolha({ tipo: "detalhe", id }) }),
                  ),
          ),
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
            h(SheetNovo, { clientes, config, onClose: () => setFolha(null), onFlash: flash, aoMudar }),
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
`,
  },
};
