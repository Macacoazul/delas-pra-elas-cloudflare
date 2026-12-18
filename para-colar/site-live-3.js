/**
 * Delas pra Elas — site-live-3.js
 * Parte do site, guardada como texto: o código do app da live — parte 3 de 4 do arquivo /app.js.
 *
 * Arquivo gerado por "npm run colar" (o texto de verdade fica nas pastas src/, app/ e site/ do projeto).
 * Cole o arquivo INTEIRO, num arquivo com o nome site-live-3.js no editor do Cloudflare. Não precisa mudar nada nele.
 *
 * O texto de cada página fica entre crases. As barras invertidas que aparecem antes de crases e de ${ são só o jeito
 * de escrever esse texto aqui dentro: o Worker entrega a página sem elas, igual ao arquivo da pasta site/.
 * "etag" é o código de verificação da página inteira (/api/saude confere se o texto colado bate com ele).
 */
export default {
  "/app.js": {
    tipo: "text/javascript; charset=utf-8",
    etag: "604bf8f6ff1eb81f",
    parte: 3,
    de: 4,
    corpo: `    };
    const [nome, setNome] = useState(c.nome || "");
    const [wpp, setWpp] = useState(c.whatsapp || "");
    const [insta, setInsta] = useState(c.instagram || "");
    const [pre, setPre] = useState(c.preExistente !== false);
    const [mesclando, setMesclando] = useState(false);
    const [buscaM, setBuscaM] = useState("");
    const [alvo, setAlvo] = useState(null);
    const editando = !!c.id;
    const candidatas = useMemo(() => {
      if (!clientes) return [];
      const q = norm(buscaM);
      return clientes.filter((x) => x.id !== c.id && (!q || norm(x.nome).includes(q))).slice(0, 6);
    }, [clientes, buscaM, c.id]);
    if (mesclando) {
      return h(
        "div",
        { class: "painel-fundo-folha", style: S.overlay, onClick: onClose },
        h(
          "div",
          { class: "painel-folha", style: S.sheet, onClick: (e) => e.stopPropagation() },
          h(
            "div",
            { style: S.sheetHead },
            h("span", { style: S.sheetTitle }, "Juntar cadastros"),
            h("button", { style: S.linkBtn, onClick: () => setMesclando(false) }, "Voltar"),
          ),
          h(
            "div",
            { style: { padding: "4px 20px 20px", overflowY: "auto" } },
            alvo
              ? h(
                  Fragment,
                  null,
                  h(
                    "p",
                    { style: { fontSize: 15, color: t.ink, lineHeight: 1.55, margin: "4px 0 0" } },
                    "Tudo que está em ",
                    h("strong", null, c.nome),
                    " passa para",
                    " ",
                    h("strong", null, alvo.nome),
                    ": as compras, o histórico e as filas.",
                  ),
                  h(
                    "p",
                    { style: { fontSize: 14, color: t.inkSoft, lineHeight: 1.5, marginTop: 12 } },
                    "O cadastro ",
                    h("strong", null, c.nome),
                    " deixa de existir. O nome que fica é",
                    " ",
                    h("strong", null, alvo.nome),
                    ". Nenhuma venda é perdida, e isso não tem como desfazer.",
                  ),
                  h(
                    "button",
                    {
                      style: { ...S.cta, marginTop: 20 },
                      onClick: () => {
                        onMesclar(c.id, alvo.id);
                        onClose();
                      },
                    },
                    "Juntar em ",
                    alvo.nome,
                  ),
                  h("button", { style: S.ctaGhost, onClick: () => setAlvo(null) }, "Escolher outra"),
                )
              : h(
                  Fragment,
                  null,
                  h(
                    "p",
                    { style: { fontSize: 14, color: t.inkSoft, lineHeight: 1.5, margin: "4px 0 12px" } },
                    "Qual cadastro é a mesma pessoa que ",
                    c.nome,
                    "?",
                  ),
                  h("input", {
                    style: S.input,
                    value: buscaM,
                    placeholder: "Buscar cliente",
                    onChange: (e) => setBuscaM(e.target.value),
                  }),
                  h(
                    "div",
                    { style: { marginTop: 10 } },
                    candidatas.map((x) =>
                      h(
                        "button",
                        { key: x.id, style: S.cliRow, onClick: () => setAlvo(x) },
                        h("span", { style: S.cliNome }, x.nome),
                        h("span", { style: S.cliSub }, x.whatsapp || ""),
                      ),
                    ),
                    candidatas.length === 0 &&
                      h(
                        "p",
                        { style: { fontSize: 14, color: t.inkSoft, padding: "10px 2px" } },
                        "Nenhuma outra cliente com esse nome.",
                      ),
                  ),
                ),
          ),
        ),
      );
    }
    return h(
      "div",
      { class: "painel-fundo-folha", style: S.overlay, onClick: onClose },
      h(
        "div",
        { class: "painel-folha", style: S.sheet, onClick: (e) => e.stopPropagation() },
        h(
          "div",
          { style: S.sheetHead },
          h("span", { style: S.sheetTitle }, editando ? "Editar cliente" : "Cadastrar cliente"),
          h("button", { style: S.linkBtn, onClick: onClose }, "Fechar"),
        ),
        h(
          "div",
          { style: { padding: "4px 20px 20px", overflowY: "auto" } },
          editando &&
            (c.pecas > 0 || c.fila > 0) &&
            h(
              "div",
              { style: S.histBox },
              h("div", { style: { fontFamily: display, fontWeight: 600, fontSize: 30, color: t.ink } }, brl(c.total)),
              h(
                "div",
                { style: { fontSize: 13, color: t.inkSoft, marginTop: 4, lineHeight: 1.5 } },
                c.pecas,
                " ",
                c.pecas === 1 ? "peça" : "peças",
                " desde sempre",
                c.ultima ? \` · última em \${dataCurta(c.ultima)}\` : "",
                c.fila > 0 ? \` · \${c.fila} na fila\` : "",
              ),
            ),
          h("label", { style: S.label }, "Nome"),
          h("input", { style: S.input, value: nome, onChange: (e) => setNome(e.target.value) }),
          h("label", { style: { ...S.label, marginTop: 16 } }, "WhatsApp"),
          h("input", {
            style: S.input,
            value: wpp,
            inputMode: "tel",
            placeholder: "(55) 99999-9999",
            onChange: (e) => setWpp(e.target.value),
          }),
          h(
            "p",
            { style: { fontSize: 13, color: t.inkSoft, margin: "7px 2px 0", lineHeight: 1.45 } },
            "Com o número salvo, a lista dela vai direto pra conversa dela.",
          ),
          h("label", { style: { ...S.label, marginTop: 16 } }, "Instagram"),
          h("input", {
            style: S.input,
            value: insta,
            autoCapitalize: "none",
            placeholder: "@usuario",
            onChange: (e) => setInsta(e.target.value),
          }),
          h(
            "button",
            { style: S.checkRow, onClick: () => setPre(!pre) },
            h("span", { style: { ...S.checkBox, ...(pre ? S.checkOn : {}) } }, pre ? "✓" : ""),
            h(
              "span",
              { style: { textAlign: "left" } },
              "Já era minha cliente antes do app",
              h("span", { style: S.checkHelp }, "Marcada assim, ela nunca entra na contagem de novas."),
            ),
          ),
          h(
            "button",
            {
              style: { ...S.cta, marginTop: 20 },
              onClick: () =>
                nome.trim() &&
                onSave({
                  ...c,
                  nome: nome.trim(),
                  whatsapp: wpp.trim(),
                  instagram: insta.trim().replace(/^@/, ""),
                  preExistente: pre,
                }),
            },
            editando ? "Salvar alterações" : "Cadastrar",
          ),
          editando &&
            perfis &&
            h(DadosDeEntrega, { key: c.id, clienteId: c.id, perfis, onFlash, abrirJa: !!c.recemCriada }),
          editando &&
            onMesclar &&
            h("button", { style: S.ctaGhost, onClick: () => setMesclando(true) }, "Essa cliente está duplicada"),
          editando &&
            perfis &&
            !c.pecas &&
            (apagando === "nao"
              ? h(
                  "button",
                  { style: { ...S.ctaGhost, color: t.red }, onClick: () => setApagando("confirmando") },
                  "Apagar cliente",
                )
              : h(
                  "div",
                  { style: { ...S.histBox, marginTop: 12, textAlign: "left" } },
                  h(
                    "p",
                    { style: { margin: 0, fontSize: 14, color: t.ink, lineHeight: 1.5 } },
                    "Apagar ",
                    h("strong", null, c.nome),
                    " de vez? Some o cadastro, os dados de entrega e o acesso dela à área da cliente.",
                  ),
                  h(
                    "button",
                    {
                      style: { ...S.cta, background: t.red, marginTop: 12 },
                      disabled: apagando === "ocupado",
                      onClick: apagar,
                    },
                    apagando === "ocupado" ? "Apagando…" : "Sim, apagar",
                  ),
                  h("button", { style: S.ctaGhost, onClick: () => setApagando("nao") }, "Não apagar"),
                )),
          erroApagar && h("p", { style: S.erro }, erroApagar),
        ),
      ),
    );
  }
  function DadosDeEntrega({ clienteId, perfis, onFlash, abrirJa }) {
    const [p, setP] = useState(null);
    const [estado, setEstado] = useState("fechado");
    const [erro, setErro] = useState("");
    const abrir2 = async () => {
      setEstado("carregando");
      setErro("");
      try {
        setP(await perfis.ler(clienteId));
        setEstado("aberto");
      } catch (e2) {
        setErro(e2.message || "Não consegui abrir os dados.");
        setEstado("fechado");
      }
    };
    useEffect(() => {
      abrir2();
    }, [clienteId]);
    useEffect(() => {
      if (abrirJa) abrir2();
    }, []);
    const mudar = (campo2, v) => setP({ ...p, [campo2]: v });
    const mudarEnd = (campo2, v) => setP({ ...p, endereco: { ...p.endereco, [campo2]: v } });
    const salvar = async () => {
      setEstado("salvando");
      setErro("");
      try {
        const { temSenha, ...dados } = p;
        setP({ ...(await perfis.salvar(clienteId, dados)), temSenha });
        onFlash("Dados de entrega salvos");
        setEstado("aberto");
      } catch (e2) {
        setErro(e2.message || "Não consegui salvar.");
        setEstado("aberto");
      }
    };
    const zerar = async () => {
      if (!window.confirm("Zerar a senha? Ela vai entrar de novo pelo “Primeiro acesso”, confirmando com o CPF."))
        return;
      try {
        await perfis.zerarSenha(clienteId);
        setP({ ...p, temSenha: false });
        onFlash("Senha zerada");
      } catch (e2) {
        setErro(e2.message || "Não consegui zerar a senha.");
      }
    };
    if (estado === "fechado" || estado === "carregando") {
      return h(
        Fragment,
        null,
        h(
          "button",
          { style: { ...S.ctaGhost, marginTop: 14 }, disabled: estado === "carregando", onClick: abrir2 },
          estado === "carregando" ? "Abrindo…" : "E-mail, CPF e endereço",
        ),
        erro && h("p", { style: S.erro }, erro),
      );
    }
    const e = p.endereco || {};
    const campo = (rotulo, valor, onChange, extra = {}) =>
      h(
        Fragment,
        null,
        h("label", { style: { ...S.label, marginTop: 12 } }, rotulo),
        h("input", { style: S.input, value: valor || "", onChange: (ev) => onChange(ev.target.value), ...extra }),
      );
    return h(
      "div",
      { style: { ...S.histBox, marginTop: 16, textAlign: "left" } },
      h(
        "div",
        { style: { fontSize: 13, color: t.inkSoft, lineHeight: 1.5 } },
        "Dados de entrega · guardados cifrados.",
      ),
      h(
        "div",
        {
          style: {
            fontSize: 13.5,
            color: t.ink,
            lineHeight: 1.5,
            marginTop: 10,
            padding: "10px 12px",
            background: t.surface,
            border: \`1px solid \${t.line}\`,
            borderRadius: 10,
          },
        },
        h("strong", { style: { fontWeight: 500 } }, "Área da cliente: "),
        p.temSenha
          ? "ela já criou a senha e entra com e-mail, WhatsApp ou Instagram."
          : p.cpf
            ? "ainda não entrou. No “Primeiro acesso” ela confirma com o CPF e cria a senha."
            : "sem CPF aqui, ela não consegue fazer o primeiro acesso: preencha o CPF ou ela entra com o Google.",
        p.temSenha &&
          h(
            "button",
            { style: { ...S.linkBtn, display: "block", padding: "6px 0 0", color: t.rose }, onClick: zerar },
            "Ela esqueceu a senha: zerar",
          ),
      ),
      campo("E-mail", p.email, (v) => mudar("email", v), { type: "email", autoCapitalize: "none", inputMode: "email" }),
      campo("CPF", p.cpf, (v) => mudar("cpf", v), { inputMode: "numeric" }),
      campo("CEP", e.cep, (v) => mudarEnd("cep", v), { inputMode: "numeric" }),
      campo("Rua", e.rua, (v) => mudarEnd("rua", v)),
      h(
        "div",
        { style: { display: "flex", gap: 10 } },
        h(
          "div",
          { style: { flex: 1 } },
          campo("Número", e.numero, (v) => mudarEnd("numero", v)),
        ),
        h(
          "div",
          { style: { flex: 2 } },
          campo("Complemento", e.complemento, (v) => mudarEnd("complemento", v)),
        ),
      ),
      campo("Bairro", e.bairro, (v) => mudarEnd("bairro", v)),
      h(
        "div",
        { style: { display: "flex", gap: 10 } },
        h(
          "div",
          { style: { flex: 3 } },
          campo("Cidade", e.cidade, (v) => mudarEnd("cidade", v)),
        ),
        h(
          "div",
          { style: { flex: 1 } },
          campo("UF", e.uf, (v) => mudarEnd("uf", v.toUpperCase().slice(0, 2))),
        ),
      ),
      erro && h("p", { style: S.erro }, erro),
      h(
        "button",
        { style: { ...S.ctaSecundario, marginTop: 14 }, disabled: estado === "salvando", onClick: salvar },
        estado === "salvando" ? "Salvando…" : "Salvar dados de entrega",
      ),
    );
  }

  // app/telas/calendario.jsx
  var SEMANA = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];
  function Calendario({ data, dia, onEscolher }) {
    const [ano, setAno] = useState(() => Number(dia.split("-")[0]));
    const [mes, setMes] = useState(() => Number(dia.split("-")[1]) - 1);
    const [sel, setSel] = useState(dia);
    const hoje = todayKey();
    const porDia = useMemo(() => {
      const m = {};
      data.vendas.forEach((v) => {
        if (!m[v.data]) m[v.data] = { total: 0, pecas: 0 };
        m[v.data].total += v.valor;
        m[v.data].pecas += 1;
      });
      return m;
    }, [data.vendas]);
    const chave = (d) => \`\${ano}-\${String(mes + 1).padStart(2, "0")}-\${String(d).padStart(2, "0")}\`;
    const celulas = useMemo(() => {
      const inicio = new Date(ano, mes, 1).getDay();
      const qtd = new Date(ano, mes + 1, 0).getDate();
      const arr = [];
      for (let i = 0; i < inicio; i++) arr.push(null);
      for (let d = 1; d <= qtd; d++) arr.push(d);
      return arr;
    }, [ano, mes]);
    const doMes = useMemo(() => {
      let total = 0;
      let lives = 0;
      Object.keys(porDia).forEach((k) => {
        const [y, m] = k.split("-").map(Number);
        if (y === ano && m === mes + 1) {
          total += porDia[k].total;
          lives += 1;
        }
      });
      return { total, lives };
    }, [porDia, ano, mes]);
    const resumoSel = useMemo(() => calcResumo(data.vendas, data.clientes, sel), [data.vendas, data.clientes, sel]);
    const andar = (n) => {
      const d = new Date(ano, mes + n, 1);
      setAno(d.getFullYear());
      setMes(d.getMonth());
    };
    const nomeMes = new Date(ano, mes, 1).toLocaleDateString("pt-BR", {
      month: "long",
      year: "numeric",
    });
    return h(
      Fragment,
      null,
      h(
        "div",
        { style: S.mesRow },
        h("button", { style: S.arrow, onClick: () => andar(-1), "aria-label": "Mês anterior" }, "‹"),
        h(
          "div",
          { style: { textAlign: "center" } },
          h("div", { style: S.mesNome }, nomeMes.charAt(0).toUpperCase() + nomeMes.slice(1)),
          h(
            "div",
            { style: S.mesSub },
            doMes.lives === 0
              ? "nenhuma live"
              : \`\${doMes.lives} \${doMes.lives === 1 ? "live" : "lives"} · \${brl(doMes.total)}\`,
          ),
        ),
        h("button", { style: S.arrow, onClick: () => andar(1), "aria-label": "Próximo mês" }, "›"),
      ),
      h(
        "div",
        { style: S.calGrid },
        SEMANA.map((s) => h("div", { key: s, style: S.calSemana }, s)),
        celulas.map((d, i) => {
          if (!d) return h("div", { key: \`v\${i}\` });
          const k = chave(d);
          const teve = !!porDia[k];
          const futuro = k > hoje;
          const escolhido = k === sel;
          return h(
            "button",
            {
              key: k,
              disabled: futuro,
              onClick: () => setSel(k),
              style: {
                ...S.calDia,
                ...(teve ? S.calDiaLive : {}),
                ...(escolhido ? S.calDiaSel : {}),
                ...(futuro ? S.calDiaFuturo : {}),
                ...(k === hoje && !escolhido ? S.calDiaHoje : {}),
              },
            },
            d,
            teve && h("span", { style: { ...S.calPonto, background: escolhido ? "#fff" : t.rose } }),
          );
        }),
      ),
      h(
        "div",
        { style: S.calDetalhe },
        h("div", { style: S.calDataSel }, dateLabel(sel)),
        resumoSel.pecas > 0
          ? h(
              Fragment,
              null,
              h("div", { style: { ...S.totalNum, fontSize: 34, marginTop: 4 } }, brl(resumoSel.total)),
              h(
                "div",
                { style: S.metaRow },
                h(Meta, { n: resumoSel.pecas, l: resumoSel.pecas === 1 ? "peça" : "peças" }),
                h(Meta, { n: resumoSel.clientes, l: resumoSel.clientes === 1 ? "cliente" : "clientes" }),
                h(Meta, { n: resumoSel.novas, l: resumoSel.novas === 1 ? "nova" : "novas", destaque: true }),
              ),
              resumoSel.pendente > 0 &&
                h(
                  "div",
                  { style: S.pendBar },
                  h("span", { style: { fontWeight: 500 } }, brl(resumoSel.pendente)),
                  " ainda a receber",
                ),
              h("button", { style: { ...S.cta, marginTop: 16 }, onClick: () => onEscolher(sel) }, "Abrir esse dia"),
            )
          : h(
              Fragment,
              null,
              h(
                "p",
                { style: { fontSize: 15, color: t.inkSoft, margin: "8px 0 0", lineHeight: 1.5 } },
                "Nenhuma peça registrada nesse dia.",
              ),
              h(
                "button",
                { style: { ...S.ctaGhost, marginTop: 14 }, onClick: () => onEscolher(sel) },
                "Lançar peça nesse dia",
              ),
            ),
        h("div", { style: { height: 40 } }),
      ),
    );
  }

  // app/telas/exportar.jsx
  function SheetMensagem({ config, onClose, onSave, onFlash }) {
    const [abertura, setAbertura] = useState(config.abertura || "");
    const [fechamento, setFechamento] = useState(config.fechamento || "");
    return h(
      "div",
      { class: "painel-fundo-folha", style: S.overlay, onClick: onClose },
      h(
        "div",
        { class: "painel-folha", style: S.sheet, onClick: (e) => e.stopPropagation() },
        h(
          "div",
          { style: S.sheetHead },
          h("span", { style: S.sheetTitle }, "Mensagem do WhatsApp"),
          h("button", { style: S.linkBtn, onClick: onClose }, "Fechar"),
        ),
        h(
          "div",
          { style: { padding: "4px 20px 20px", overflowY: "auto" } },
          h(
            "p",
            { style: { fontSize: 14, color: t.inkSoft, lineHeight: 1.55, margin: "0 0 16px" } },
            "É o texto que acompanha a lista de peças de cada cliente. Escreva",
            " ",
            h("strong", null, "{nome}"),
            " para o nome dela, ",
            h("strong", null, "{data}"),
            " para a data da live, ",
            h("strong", null, "{total}"),
            " e ",
            h("strong", null, "{apagar}"),
            " para os valores.",
          ),
          h("label", { style: S.label }, "Antes da lista"),
          h("textarea", {
            value: abertura,
            onChange: (e) => setAbertura(e.target.value),
            style: { ...S.exportTxt, height: 170 },
          }),
          h("label", { style: { ...S.label, marginTop: 16 } }, "Depois da lista"),
          h("textarea", {
            value: fechamento,
            onChange: (e) => setFechamento(e.target.value),
            style: { ...S.exportTxt, height: 170 },
          }),
          h(
            "button",
            {
              style: { ...S.cta, marginTop: 18 },
              onClick: () => {
                onSave({ abertura, fechamento });
                onFlash("Mensagem salva");
                onClose();
              },
            },
            "Salvar mensagem",
          ),
          h(
            "button",
            {
              style: S.ctaGhost,
              onClick: () => {
                setAbertura(ABERTURA_PADRAO);
                setFechamento(FECHAMENTO_PADRAO);
              },
            },
            "Voltar ao texto original",
          ),
        ),
      ),
    );
  }
  function SheetExport({ dados, onClose, onFlash }) {
    const [i, setI] = useState(0);
    const [baixou, setBaixou] = useState("");
    const op = dados.opcoes[i];
    const copiar2 = async () => {
      try {
        await navigator.clipboard.writeText(op.texto);
        onFlash("Copiado, é só colar no WhatsApp");
      } catch (e) {
        onFlash("Selecione o texto e copie na mão");
      }
    };
    const baixar = () => {
      try {
        const blob = op.gerarArquivo
          ? op.gerarArquivo()
          : new Blob(["\\uFEFF" + op.csv], { type: "text/csv;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = op.arquivo;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(url), 1e3);
        setBaixou("ok");
      } catch (e) {
        setBaixou("erro");
      }
    };
    const temNumero = !!numeroDoWhatsapp(dados.whatsapp);
    const enviar = () => {
      try {
        const aba = window.open(linkDoWhatsapp(dados.whatsapp, op.texto), "_blank");
        if (aba) aba.opener = null;
        else setBaixou("bloqueado");
      } catch (e) {
        setBaixou("bloqueado");
      }
    };
    return h(
      "div",
      { class: "painel-fundo-folha", style: S.overlay, onClick: onClose },
      h(
        "div",
        { class: "painel-folha", style: S.sheet, onClick: (e) => e.stopPropagation() },
        h(
          "div",
          { style: S.sheetHead },
          h("span", { style: S.sheetTitle }, dados.titulo),
          h("button", { style: S.linkBtn, onClick: onClose }, "Fechar"),
        ),
        h(
          "div",
          { style: { padding: "4px 20px 20px", overflowY: "auto" } },
          dados.opcoes.length > 1 &&
            h(
              "div",
              { style: { ...S.segmento, marginBottom: 12 } },
              dados.opcoes.map((o, n) =>
                h(
                  "button",
                  {
                    key: o.rotulo,
                    style: { ...S.segBtn, ...(n === i ? S.segOnEscopo : {}) },
                    onClick: () => {
                      setI(n);
                      setBaixou("");
                    },
                  },
                  o.rotulo,
                ),
              ),
            ),
          h("textarea", {
            readOnly: true,
            value: op.texto,
            onFocus: (e) => e.target.select(),
            style: S.exportTxt,
          }),
          temNumero
            ? h(
                Fragment,
                null,
                h(
                  "button",
                  { style: { ...S.cta, marginTop: 14 }, onClick: enviar },
                  "Enviar para ",
                  dados.titulo.split(" ")[0],
                  " no WhatsApp",
                ),
                h("button", { style: S.ctaGhost, onClick: copiar2 }, "Só copiar o texto"),
              )
            : h("button", { style: { ...S.cta, marginTop: 14 }, onClick: copiar2 }, "Copiar para o WhatsApp"),
          h("button", { style: S.ctaGhost, onClick: baixar }, op.rotuloArquivo || "Baixar planilha (.csv)"),
          dados.whatsapp !== void 0 &&
            !temNumero &&
            h(
              "p",
              { style: { fontSize: 13, color: t.inkSoft, marginTop: 12, lineHeight: 1.5 } },
              "Salve o WhatsApp dela no cadastro e o envio passa a ser direto, sem copiar e colar.",
            ),
          baixou === "bloqueado" &&
            h(
              "p",
              { style: S.erro },
              'O navegador bloqueou a abertura do WhatsApp aqui dentro. Use "Só copiar o texto" — o envio direto funciona quando a ferramenta estiver publicada num link próprio.',
            ),
          baixou === "erro" &&
            h(
              "p",
              { style: S.erro },
              "O download foi bloqueado aqui. Use o botão de copiar — a planilha vai funcionar quando a ferramenta estiver publicada num link próprio.",
            ),
          baixou === "ok" &&
            h(
              "p",
              { style: { fontSize: 13, color: t.inkSoft, marginTop: 12, lineHeight: 1.5 } },
              "Se o arquivo não aparecer nos downloads, use o botão de copiar.",
            ),
        ),
      ),
    );
  }
  function SheetBackup({ texto: texto2, onClose, onFlash }) {
    const copiar2 = async () => {
      try {
        await navigator.clipboard.writeText(texto2);
        onFlash("Backup copiado");
      } catch (e) {
        onFlash("Selecione o texto e copie na mão");
      }
    };
    const baixar = () => {
      try {
        const url = URL.createObjectURL(new Blob([texto2], { type: "application/json;charset=utf-8" }));
        const a = document.createElement("a");
        a.href = url;
        a.download = \`backup-delas-pra-elas-\${todayKey()}.json\`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(url), 1e3);
      } catch (e) {
        onFlash("Não deu para baixar o arquivo. Use o botão de copiar.");
      }
    };
    return h(
      "div",
      { class: "painel-fundo-folha", style: S.overlay, onClick: onClose },
      h(
        "div",
        { class: "painel-folha", style: S.sheet, onClick: (e) => e.stopPropagation() },
        h(
          "div",
          { style: S.sheetHead },
          h("span", { style: S.sheetTitle }, "Backup dos dados"),
          h("button", { style: S.linkBtn, onClick: onClose }, "Fechar"),
        ),
        h(
          "div",
          { style: { padding: "4px 20px 20px" } },
          h(
            "p",
            { style: { fontSize: 14, color: t.inkSoft, lineHeight: 1.5, margin: "0 0 14px" } },
            "Baixe o arquivo (ou copie o texto e cole num bloco de notas). É a cópia de segurança de tudo que está registrado, menos as fotos das peças.",
          ),
          h("textarea", {
            readOnly: true,
            value: texto2,
            onFocus: (e) => e.target.select(),
            style: {
              width: "100%",
              height: 180,
              background: t.surface,
              color: t.inkSoft,
              border: \`1px solid \${t.line}\`,
              borderRadius: 9,
              padding: 12,
              fontSize: 12,
              fontFamily: "monospace",
              resize: "none",
            },
          }),
          h("button", { style: { ...S.cta, marginTop: 14 }, onClick: baixar }, "Baixar arquivo do backup"),
          h("button", { style: S.ctaGhost, onClick: copiar2 }, "Copiar o texto"),
        ),
      ),
    );
  }

  // app/telas/encerrar.jsx
  var st = {
    numeros: { display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8, margin: "4px 0 18px" },
    caixa: {
      background: t.surface,
      border: \`1px solid \${t.line}\`,
      borderRadius: 10,
      padding: "10px 8px",
      textAlign: "center",
    },
    valor: { fontFamily: display, fontWeight: 600, fontSize: 21, color: t.ink },
    rotulo: { fontSize: 12, color: t.inkSoft, marginTop: 2 },
    titulo: { fontSize: 13, color: t.inkSoft, textTransform: "uppercase", letterSpacing: 0.6, margin: "6px 0 8px" },
    cliente: { background: t.surface, border: \`1px solid \${t.line}\`, borderRadius: 12, padding: 12, marginBottom: 10 },
    linha: { display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 10 },
    nome: {
      fontSize: 15,
      color: t.ink,
      fontWeight: 500,
      minWidth: 0,
      overflow: "hidden",
      textOverflow: "ellipsis",
      whiteSpace: "nowrap",
    },
    falta: { fontSize: 15, color: t.amber, flexShrink: 0 },
    sub: { fontSize: 13, color: t.inkSoft, marginTop: 2 },
    acoes: { display: "flex", gap: 8, marginTop: 10 },
    botao: {
      flex: 1,
      borderRadius: 9,
      padding: "10px 8px",
      fontSize: 14,
      border: \`1px solid \${t.line}\`,
      background: t.surface,
      color: t.ink,
    },
    botaoWhats: {
      flex: 1.4,
      borderRadius: 9,
      padding: "10px 8px",
      fontSize: 14,
      border: "none",
      background: t.green,
      color: "#fff",
    },
    enviada: { fontSize: 12, color: t.green, marginTop: 8 },
    pagou: {
      display: "flex",
      justifyContent: "space-between",
      fontSize: 14,
      color: t.ink,
      padding: "9px 2px",
      borderBottom: \`1px solid \${t.line}\`,
    },
  };
  function SheetEncerrar({ grupos, dia, config, onMarcarPago, onExportarDia, onClose, onFlash }) {
    const [enviadas, setEnviadas] = useState({});
    const [marcando, setMarcando] = useState("");
    const { faltam, pagaram, total, recebido, falta } = fechamentoDaLive(grupos);
    const anotar = (id) => setEnviadas((e) => ({ ...e, [id]: true }));
    const cobrar = (g) => {
      const aba = window.open(linkDoWhatsapp(g.cliente.whatsapp, mensagemDaLive(g, dia, config)), "_blank", "noopener");
      if (aba) aba.opener = null;
      anotar(g.cliente.id);
    };
    const copiar2 = async (g) => {
      try {
        await navigator.clipboard.writeText(mensagemDaLive(g, dia, config));
        onFlash(\`Mensagem de \${g.cliente.nome.split(" ")[0]} copiada\`);
        anotar(g.cliente.id);
      } catch (e) {
        onFlash('Não deu para copiar. Use "Exportar lista dela" na tela da live.');
      }
    };
    const marcarPago = async (g) => {
      setMarcando(g.cliente.id);
      const ok = await onMarcarPago(g.vendas.filter((v) => !v.pago).map((v) => v.id));
      setMarcando("");
      if (ok) onFlash(\`\${g.cliente.nome.split(" ")[0]} marcada como paga\`);
    };
    return h(
      "div",
      { class: "painel-fundo-folha", style: S.overlay, onClick: onClose },
      h(
        "div",
        {
          class: "painel-folha",
          style: S.sheet,
          onClick: (e) => e.stopPropagation(),
          role: "dialog",
          "aria-label": "Encerrar a live",
        },
        h(
          "div",
          { style: S.sheetHead },
          h("span", { style: S.sheetTitle }, "Live de ", dataCurta(dia)),
          h("button", { style: S.linkBtn, onClick: onClose }, "Fechar"),
        ),
        h(
          "div",
          { style: { padding: "4px 20px 24px", overflowY: "auto" } },
          h(
            "div",
            { style: st.numeros },
            h(
              "div",
              { style: st.caixa },
              h("div", { style: st.valor }, brl(total)),
              h("div", { style: st.rotulo }, "vendido"),
            ),
            h(
              "div",
              { style: st.caixa },
              h("div", { style: { ...st.valor, color: t.green } }, brl(recebido)),
              h("div", { style: st.rotulo }, "recebido"),
            ),
            h(
              "div",
              { style: st.caixa },
              h("div", { style: { ...st.valor, color: falta > 0 ? t.amber : t.green } }, brl(falta)),
              h("div", { style: st.rotulo }, "falta receber"),
            ),
          ),
          faltam.length === 0
            ? h("p", { style: { ...S.ok, margin: "0 0 18px" } }, "Todo mundo já pagou. Live encerrada! 🎉")
            : h(
                Fragment,
                null,
                h("p", { style: st.titulo }, "Falta pagar (", faltam.length, ")"),
                faltam.map((g) => {
                  const id = g.cliente.id;
                  const temNumero = !!numeroDoWhatsapp(g.cliente.whatsapp);
                  const pendentes = g.vendas.filter((v) => !v.pago).length;
                  return h(
                    "div",
                    { key: id, style: st.cliente },
                    h(
                      "div",
                      { style: st.linha },
                      h("span", { style: st.nome }, g.cliente.nome),
                      h("span", { style: st.falta }, brl(g.falta)),
                    ),
                    h(
                      "div",
                      { style: st.sub },
                      pendentes,
                      " ",
                      pendentes === 1 ? "peça pendente" : "peças pendentes",
                      " de ",
                      g.vendas.filter((v) => !v.brinde).length,
                      !temNumero && " · sem WhatsApp no cadastro",
                    ),
                    h(
                      "div",
                      { style: st.acoes },
                      temNumero
                        ? h("button", { style: st.botaoWhats, onClick: () => cobrar(g) }, "Cobrar no WhatsApp")
                        : h("button", { style: st.botaoWhats, onClick: () => copiar2(g) }, "Copiar mensagem"),
                      h(
                        "button",
                        { style: st.botao, disabled: marcando === id, onClick: () => marcarPago(g) },
                        marcando === id ? "Salvando…" : "Já pagou",
                      ),
                    ),
                    enviadas[id] && h("div", { style: st.enviada }, "✓ mensagem enviada nesta tela"),
                  );
                }),
              ),
          pagaram.length > 0 &&
            h(
              Fragment,
              null,
              h("p", { style: { ...st.titulo, marginTop: 14 } }, "Já pagaram (", pagaram.length, ")"),
              pagaram.map((g) =>
                h(
                  "div",
                  { key: g.cliente.id, style: st.pagou },
                  h("span", null, g.cliente.nome),
                  h("span", { style: { color: t.green } }, brl(g.total)),
                ),
              ),
            ),
          h("button", { style: { ...S.ctaGhost, marginTop: 16 }, onClick: onExportarDia }, "Exportar relatório do dia"),
        ),
      ),
    );
  }

  // app/farm.js
  var TAMANHOS2 = ["PP", "P", "M", "G", "GG"];
  function estoqueDoFarm(estampas, vendas) {
    const vendidos = {};
    for (const v of vendas) {
      if (!v.estampaId || !v.tamanho) continue;
      vendidos[v.estampaId] = vendidos[v.estampaId] || {};
      vendidos[v.estampaId][v.tamanho] = (vendidos[v.estampaId][v.tamanho] || 0) + 1;
    }
    return estampas
      .map((e) => {
        const ja = vendidos[e.id] || {};
        const linha = TAMANHOS2.map((tam) => {
          const total = Number((e.qtd || {})[tam]) || 0;
          const vendido = ja[tam] || 0;
          return { tam, total, vendido, resta: total - vendido };
        }).filter((x) => x.total > 0 || x.vendido > 0);
        const soma2 = (k) => linha.reduce((s, x) => s + x[k], 0);
        return { ...e, linha, total: soma2("total"), vendido: soma2("vendido"), resta: soma2("resta") };
      })
      .sort((a, b) => Number(b.resta > 0) - Number(a.resta > 0) || norm(a.nome).localeCompare(norm(b.nome)));
  }

  // app/telas/farm.jsx
  var st2 = {
    topo: { display: "flex", alignItems: "baseline", gap: 10, padding: "14px 20px 0" },
    topoNum: { fontFamily: display, fontWeight: 600, fontSize: 37, lineHeight: 1, color: t.ink },
    topoTxt: { fontSize: 14, color: t.inkSoft },
    busca: { margin: "12px 20px 0" },
    tamRow: { display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 8, padding: "12px 14px 4px" },
    chip: {
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      gap: 1,
      padding: "10px 2px 8px",
      border: \`1.5px solid \${t.rose}\`,
      borderRadius: 12,
      background: t.surface,
      color: t.ink,
      minHeight: 72,
    },
    chipVazio: { borderColor: t.line, background: t.bg, color: t.inkFaint },
    chipTam: { fontSize: 13, fontWeight: 600, letterSpacing: 0.4 },
    chipNum: { fontFamily: display, fontWeight: 600, fontSize: 28, lineHeight: 1.1, color: t.rose },
    chipDe: { fontSize: 11, color: t.inkFaint },
    barra: { height: 4, borderRadius: 2, background: t.line, margin: "6px 14px 0", overflow: "hidden" },
    valor: { fontFamily: display, fontWeight: 600, fontSize: 32, color: t.ink, margin: "6px 0 2px" },
    cod: { fontSize: 13, color: t.inkSoft, marginLeft: 8, fontFamily: "inherit" },
    grade: { display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 8 },
    qtdIn: { ...S.input, textAlign: "center", padding: "12px 4px", fontSize: 17 },
  };
  function Farm({ estampas, vendas, clientes, onSalvar, onExcluir, onVender, onFlash }) {
    const [editar, setEditar] = useState(null);
    const [vender, setVender] = useState(null);
    const [verEsgotadas, setVerEsgotadas] = useState(false);
    const [busca, setBusca] = useState("");
    const lista = useMemo(() => estoqueDoFarm(estampas, vendas), [estampas, vendas]);
    const q = norm(busca);
    const visiveis = lista.filter(
      (e) => (verEsgotadas || e.resta > 0) && (!q || norm(\`\${e.nome} \${e.codigo || ""}\`).includes(q)),
    );
    const esgotadas = lista.filter((e) => e.resta <= 0).length;
    const totais = lista.reduce((s, e) => ({ resta: s.resta + e.resta, vendido: s.vendido + e.vendido }), {
      resta: 0,
      vendido: 0,
    });
    return h(
      Fragment,
      null,
      lista.length > 0 &&
        h(
          "div",
          { style: st2.topo },
          h("span", { style: st2.topoNum }, totais.resta),
          h(
            "span",
            { style: st2.topoTxt },
            totais.resta === 1 ? "peça na mão" : "peças na mão",
            totais.vendido > 0 ? \` · \${totais.vendido} \${totais.vendido === 1 ? "vendida" : "vendidas"}\` : "",
          ),
        ),
      lista.length > 4 &&
        h(
          "div",
          { style: st2.busca },
          h("input", {
            style: S.input,
            value: busca,
            onChange: (e) => setBusca(e.target.value),
            placeholder: "Buscar estampa ou código",
            "aria-label": "Buscar estampa",
          }),
        ),
      h(
        "main",
        { style: { ...S.list, paddingTop: 14 } },
        lista.length === 0
          ? h(
              "div",
              { style: S.empty },
              h("p", { style: S.emptyTitle }, "Nenhuma estampa cadastrada."),
              h(
                "p",
                { style: S.emptyTxt },
                "Cadastre a estampa uma vez com a quantidade de cada tamanho. Depois é só tocar no tamanho para lançar a venda.",
              ),
            )
          : visiveis.map((e) =>
              h(
                "article",
                { key: e.id, style: S.card },
                h(
                  "div",
                  { style: S.cardHead },
                  h(
                    "div",
                    { style: { minWidth: 0 } },
                    h("div", { style: S.cliNome }, e.nome),
                    h(
                      "div",
                      { style: S.cliSub },
                      e.codigo ? \`código \${e.codigo} · \` : "",
                      e.vendido,
                      " de ",
                      e.total,
                      " ",
                      e.total === 1 ? "vendida" : "vendidas",
                    ),
                  ),
                  h(
                    "div",
                    { style: { textAlign: "right", flexShrink: 0 } },
                    h("div", { style: S.cliTotal }, brl(e.valor)),
                  ),
                ),
                h(
                  "div",
                  { style: st2.barra, "aria-hidden": "true" },
                  h("div", {
                    style: {
                      width: \`\${e.total ? Math.min(100, (e.vendido / e.total) * 100) : 0}%\`,
                      height: "100%",
                      background: t.rose,
                    },
                  }),
                ),
                h(
                  "div",
                  { style: st2.tamRow },
                  e.linha.map((x) =>
                    h(
                      "button",
                      {
                        key: x.tam,
                        disabled: x.resta <= 0,
                        style: { ...st2.chip, ...(x.resta <= 0 ? st2.chipVazio : {}) },
                        onClick: () => setVender({ estampa: e, tamanho: x.tam }),
                        "aria-label": \`\${e.nome} \${x.tam}: \${x.resta} de \${x.total}\`,
                      },
                      h("span", { style: st2.chipTam }, x.tam),
                      h("span", { style: { ...st2.chipNum, ...(x.resta <= 0 ? { color: t.inkFaint } : {}) } }, x.resta),
                      h("span", { style: st2.chipDe }, "de ", x.total),
                    ),
                  ),
                ),
                h("button", { style: S.cardExport, onClick: () => setEditar({ estampa: e }) }, "Editar estampa"),
              ),
            ),
        esgotadas > 0 &&
          h(
            "button",
            { style: { ...S.ctaGhost, marginTop: 8 }, onClick: () => setVerEsgotadas(!verEsgotadas) },
            verEsgotadas
              ? "Esconder as esgotadas"
              : \`Ver \${esgotadas} \${esgotadas === 1 ? "estampa esgotada" : "estampas esgotadas"}\`,
          ),
        h("div", { style: { height: 96 } }),
      ),
      h(
        "div",
        { class: "painel-doca", style: S.dock },
        h("button", { style: S.cta, onClick: () => setEditar({}) }, "Cadastrar estampa"),
      ),
      editar &&
        h(SheetEstampa, {
          estampa: editar.estampa,
          onClose: () => setEditar(null),
          onSave: async (e) => {
            const ok = await onSalvar(e);
            if (ok !== false) {
              onFlash(e.id ? "Estampa atualizada" : "Estampa cadastrada");
              setEditar(null);
            }
          },
          onExcluir: async (e) => {
            await onExcluir(e);
            setEditar(null);
          },
        }),
      vender &&
        h(SheetVenderEstampa, {
          estampa: vender.estampa,
          tamanho: vender.tamanho,
          clientes,
          onClose: () => setVender(null),
          onVender: async (nome, clienteId) => {
            await onVender(vender.estampa, vender.tamanho, nome, clienteId);
            setVender(null);
          },
        }),
    );
  }
  function SheetVenderEstampa({ estampa, tamanho, clientes, onClose, onVender }) {
    const [nome, setNome] = useState("");
    const [enviando, setEnviando] = useState(false);
    const campo = useRef(null);
    useEffect(() => {
      const id = setTimeout(() => campo.current && campo.current.focus(), 120);
      return () => clearTimeout(id);
    }, []);
    const q = norm(nome);
    const sugestoes = useMemo(
      () => (q ? clientes.filter((c) => norm(c.nome).includes(q)).slice(0, 6) : []),
      [q, clientes],
    );
    const exata = clientes.find((c) => norm(c.nome) === q);
    const lancar = async (n, id) => {
      if (enviando || !n.trim()) return;
      setEnviando(true);
      await onVender(n.trim(), id || null);
    };
    return h(
      "div",
      { class: "painel-fundo-folha", style: S.overlay, onClick: onClose },
      h(
        "div",
        {
          class: "painel-folha",
          style: S.sheet,
          onClick: (e) => e.stopPropagation(),
          role: "dialog",
          "aria-label": \`Vender \${estampa.nome} \${tamanho}\`,
        },
        h(
          "div",
          { style: S.sheetHead },
          h("span", { style: S.sheetTitle }, estampa.nome, " · ", tamanho),
          h("button", { style: S.linkBtn, onClick: onClose }, "Fechar"),
        ),
        h(
          "div",
          { style: { padding: "4px 20px 20px", overflowY: "auto" } },
          h(
            "div",
            { style: st2.valor },
            brl(estampa.valor),
            estampa.codigo ? h("span", { style: st2.cod }, "código ", estampa.codigo) : null,
          ),
          h("label", { style: { ...S.label, marginTop: 14 }, htmlFor: "farm-quem" }, "Quem levou"),
          h("input", {
            id: "farm-quem",
            ref: campo,
            style: S.input,
            value: nome,
            autoComplete: "off",
            placeholder: "Comece a digitar o nome",
            onChange: (e) => setNome(e.target.value),
            onKeyDown: (e) => {
              if (e.key !== "Enter" || !nome.trim()) return;
              const alvo = exata || (sugestoes.length === 1 ? sugestoes[0] : null);
              lancar(alvo ? alvo.nome : nome, alvo ? alvo.id : null);
            },
          }),
          sugestoes.length > 0 &&
            h(
              "div",
              { style: S.sugBox },
              sugestoes.map((c) =>
                h(
                  "button",
                  { key: c.id, style: S.sugItem, onClick: () => lancar(c.nome, c.id) },
                  h("span", null, c.nome),
                  h("span", { style: { color: t.inkFaint, fontSize: 13 } }, "lançar"),
                ),
              ),
            ),
          nome.trim() &&
            !exata &&
            h(
              "button",
              {
                style: { ...S.cta, marginTop: 14, opacity: enviando ? 0.6 : 1 },
                disabled: enviando,
                onClick: () => lancar(nome, null),
              },
              "Lançar para ",
              nome.trim(),
              " (cliente nova)",
            ),
          exata &&
            h(
              "button",
              {
                style: { ...S.cta, marginTop: 14, opacity: enviando ? 0.6 : 1 },
                disabled: enviando,
                onClick: () => lancar(exata.nome, exata.id),
              },
              "Lançar para ",
              exata.nome,
            ),
        ),
      ),
    );
  }
  function SheetEstampa({ estampa, onClose, onSave, onExcluir }) {
    const editando = !!(estampa && estampa.id);
    const [nome, setNome] = useState(editando ? estampa.nome : "");
    const [codigo, setCodigo] = useState(editando ? estampa.codigo || "" : "");
    const [valor, setValor] = useState(editando ? String(estampa.valor).replace(".", ",") : "");
    const [qtd, setQtd] = useState(() =>
      Object.fromEntries(
        TAMANHOS2.map((x) => [x, editando && estampa.qtd && estampa.qtd[x] ? String(estampa.qtd[x]) : ""]),
      ),
    );
    const [erro, setErro] = useState("");
    const [salvando, setSalvando] = useState(false);
    const [confirmar, setConfirmar] = useState(false);
    const salvar = async () => {
      if (!nome.trim()) return setErro("Falta o nome da estampa.");
      if (parseMoney(valor) <= 0) return setErro("Falta o valor da estampa.");
      const q = {};
      for (const x of TAMANHOS2) {
        const n = qtd[x] === "" ? 0 : Number(qtd[x]);
        if (!Number.isInteger(n) || n < 0 || n > 9999) return setErro(\`Quantidade do \${x} inválida.\`);
        if (n > 0) q[x] = n;
      }
      if (!Object.keys(q).length && !editando) return setErro("Coloque a quantidade de pelo menos um tamanho.");
      setSalvando(true);
      await onSave({
        id: editando ? estampa.id : void 0,
        nome: nome.trim(),
        codigo: codigo.trim(),
        valor: parseMoney(valor),
        qtd: q,
        criadaEm: editando ? estampa.criadaEm : void 0,
      });
      setSalvando(false);
    };
    return h(
      "div",
      { class: "painel-fundo-folha", style: S.overlay, onClick: onClose },
      h(
        "div",
        {
          class: "painel-folha",
          style: S.sheet,
          onClick: (e) => e.stopPropagation(),
          role: "dialog",
          "aria-label": editando ? "Editar estampa" : "Cadastrar estampa",
        },
        h(
          "div",
          { style: S.sheetHead },
          h("span", { style: S.sheetTitle }, editando ? "Editar estampa" : "Cadastrar estampa"),
          h("button", { style: S.linkBtn, onClick: onClose }, "Fechar"),
        ),
        h(
          "div",
          { style: { padding: "4px 20px 24px", overflowY: "auto" } },
          h("label", { style: S.label, htmlFor: "est-nome" }, "Nome da estampa"),
          h("input", {
            id: "est-nome",
            style: S.input,
            value: nome,
            onChange: (e) => setNome(e.target.value),
            placeholder: "Ex.: Caixa d'água",
          }),
          h(
            "div",
            { style: { display: "flex", gap: 10 } },
            h(
              "div",
              { style: { flex: 1 } },
              h("label", { style: S.label, htmlFor: "est-cod" }, "Código (opcional)"),
              h("input", {
                id: "est-cod",
                style: S.input,
                value: codigo,
                onChange: (e) => setCodigo(e.target.value),
                placeholder: "Ex.: 120",
              }),
            ),
            h(
              "div",
              { style: { flex: 1 } },
              h("label", { style: S.label, htmlFor: "est-valor" }, "Valor (R$)"),
              h("input", {
                id: "est-valor",
                style: S.input,
                inputMode: "decimal",
                value: valor,
                onChange: (e) => setValor(e.target.value),
                placeholder: "0,00",
              }),
            ),
          ),
          h("label", { style: S.label }, "Quantidade de cada tamanho"),
          h(
            "div",
            { style: st2.grade },
            TAMANHOS2.map((x) =>
              h(
                "div",
                { key: x, style: { textAlign: "center" } },
                h("div", { style: { fontSize: 13, fontWeight: 600, color: t.inkSoft, marginBottom: 4 } }, x),
                h("input", {
                  style: st2.qtdIn,
                  inputMode: "numeric",
                  "aria-label": \`Quantidade \${x}\`,
                  value: qtd[x],
                  onChange: (e) => setQtd({ ...qtd, [x]: e.target.value.replace(/\\D/g, "").slice(0, 4) }),
                  placeholder: "0",
                }),
              ),
            ),
          ),
          editando &&
            estampa.vendido > 0 &&
            h(
              "p",
              { style: { ...S.notaPequena, marginTop: 10 } },
              "Já ",
              estampa.vendido === 1 ? "saiu 1 peça" : \`saíram \${estampa.vendido} peças\`,
              ". A quantidade é o total que você tinha; o que resta é calculado sozinho.",
            ),
          erro && h("p", { style: S.erro }, erro),
          h(
            "button",
            { style: { ...S.cta, marginTop: 16, opacity: salvando ? 0.6 : 1 }, disabled: salvando, onClick: salvar },
            editando ? "Salvar alterações" : "Cadastrar estampa",
          ),
          editando &&
            (estampa.vendido > 0
              ? h(
                  "p",
                  { style: { ...S.notaPequena, marginTop: 12 } },
                  "Essa estampa já tem ",
                  estampa.vendido,
                  " ",
                  estampa.vendido === 1 ? "venda" : "vendas",
                  ". Para tirar da lista, zere as quantidades em vez de apagar (assim o histórico fica certo).",
                )
              : confirmar
                ? h(
                    "button",
                    { style: { ...S.ctaGhost, color: t.rose, borderColor: t.rose }, onClick: () => onExcluir(estampa) },
                    "Toque de novo para apagar",
                  )
                : h("button", { style: S.ctaGhost, onClick: () => setConfirmar(true) }, "Apagar estampa")),
        ),
      ),
    );
  }

  // app/telas/brinde.jsx
  function SheetBrinde({ cliente, brinde, onClose, onSalvar, onTirar }) {
    const editando = !!brinde;
    const [nome, setNome] = useState(editando ? brinde.peca : "");
    const [valor, setValor] = useState(editando ? String(Math.abs(brinde.valor)).replace(".", ",") : "");
    const [erro, setErro] = useState("");
    const [salvando, setSalvando] = useState(false);
    const salvar = async () => {
      if (!nome.trim()) return setErro("Falta o nome do brinde.");
      const v = parseMoney(valor);
      if (v <= 0) return setErro("Falta quanto o brinde desconta.");
      setSalvando(true);
      await onSalvar({ nome: nome.trim(), valor: v });
      setSalvando(false);
    };
    return h(
      "div",
      { class: "painel-fundo-folha", style: S.overlay, onClick: onClose },
      h(
        "div",
        {
          class: "painel-folha",
          style: S.sheet,
          onClick: (e) => e.stopPropagation(),
          role: "dialog",
          "aria-label": editando ? "Editar brinde" : "Dar brinde",
        },
        h(
          "div",
          { style: S.sheetHead },
          h("span", { style: S.sheetTitle }, editando ? "Editar brinde" : \`Brinde para \${cliente.nome.split(" ")[0]}\`),
          h("button", { style: S.linkBtn, onClick: onClose }, "Fechar"),
        ),
        h(
          "div",
          { style: { padding: "4px 20px 24px", overflowY: "auto" } },
          h("label", { style: S.label, htmlFor: "brinde-nome" }, "O que é o brinde"),
          h("input", {
            id: "brinde-nome",
            style: S.input,
            value: nome,
            onChange: (e) => setNome(e.target.value),
            placeholder: "Ex.: Lenço de presente",
          }),
`,
  },
};
