/**
 * Delas pra Elas — site-live-4.js
 * Parte do site, guardada como texto: o código do app da live — parte 4 de 4 do arquivo /app.js.
 *
 * Arquivo gerado por "npm run colar" (o texto de verdade fica nas pastas src/, app/ e site/ do projeto).
 * Cole o arquivo INTEIRO, num arquivo com o nome site-live-4.js no editor do Cloudflare. Não precisa mudar nada nele.
 *
 * O texto de cada página fica entre crases. As barras invertidas que aparecem antes de crases e de ${ são só o jeito
 * de escrever esse texto aqui dentro: o Worker entrega a página sem elas, igual ao arquivo da pasta site/.
 * "etag" é o código de verificação da página inteira (/api/saude confere se o texto colado bate com ele).
 */
export default {
  "/app.js": {
    tipo: "text/javascript; charset=utf-8",
    etag: "604bf8f6ff1eb81f",
    parte: 4,
    de: 4,
    corpo: `          h("label", { style: S.label, htmlFor: "brinde-valor" }, "Quanto desconta do total (R$)"),
          h("input", {
            id: "brinde-valor",
            style: S.input,
            inputMode: "decimal",
            value: valor,
            onChange: (e) => setValor(e.target.value),
            placeholder: "0,00",
          }),
          h(
            "p",
            { style: { ...S.notaPequena, marginTop: 8 } },
            "Aparece na lista dela como desconto",
            parseMoney(valor) > 0 ? \` de \${brl(parseMoney(valor))}\` : "",
            " e diminui o valor a pagar. Não conta como peça vendida.",
          ),
          erro && h("p", { style: S.erro }, erro),
          h(
            "button",
            { style: { ...S.cta, marginTop: 16, opacity: salvando ? 0.6 : 1 }, disabled: salvando, onClick: salvar },
            editando ? "Salvar alterações" : "Dar brinde",
          ),
          editando && h("button", { style: { ...S.ctaGhost, color: t.rose }, onClick: onTirar }, "Tirar o brinde"),
        ),
      ),
    );
  }

  // app/telas/folha.jsx
  function Folha({ titulo, aoFechar, rotuloFechar = "Fechar", children }) {
    return h(
      "div",
      { class: "painel-fundo-folha", style: S.overlay, onClick: aoFechar },
      h(
        "div",
        {
          class: "painel-folha",
          style: S.sheet,
          onClick: (e) => e.stopPropagation(),
          role: "dialog",
          "aria-modal": "true",
          "aria-label": titulo,
        },
        h(
          "div",
          { style: S.sheetHead },
          h("span", { style: S.sheetTitle }, titulo),
          h("button", { style: S.linkBtn, onClick: aoFechar }, rotuloFechar),
        ),
        h("div", { style: { padding: "4px 20px 20px", overflowY: "auto" } }, children),
      ),
    );
  }

  // app/telas/conta.jsx
  var SENHA_MIN = 8;
  var plural2 = (n, um, varios) => \`\${n.toLocaleString("pt-BR")} \${n === 1 ? um : varios}\`;
  function SheetConta({ usuario, pendentes, aoFechar, aoAbrir, aoSair }) {
    const [confirmando, setConfirmando] = useState(false);
    const [saindo, setSaindo] = useState(false);
    const [erro, setErro] = useState("");
    const dona = usuario.papel === "dono";
    const sair = async () => {
      setSaindo(true);
      setErro("");
      try {
        await aoSair();
      } catch (e) {
        setErro(
          e instanceof SemRede
            ? "Sem internet: não dá para sair agora. Tente de novo quando a conexão voltar."
            : textoDoErro(e),
        );
        setSaindo(false);
        setConfirmando(false);
      }
    };
    return h(
      Folha,
      { titulo: "Minha conta", aoFechar },
      h(
        "p",
        { style: S.nota },
        "Você entrou como ",
        h("strong", null, usuario.email),
        dona ? " (dona do brechó)." : ".",
      ),
      h("button", { style: S.ctaGhost, onClick: () => aoAbrir("senha") }, "Trocar minha senha"),
      dona &&
        h(
          Fragment,
          null,
          h("button", { style: S.ctaGhost, onClick: () => aoAbrir("equipe") }, "Equipe do app"),
          h("a", { style: S.botaoLink, href: "/fretes.html" }, "Abrir Fretes"),
          h("button", { style: S.ctaGhost, onClick: () => aoAbrir("restaurar") }, "Restaurar backup antigo"),
        ),
      confirmando
        ? h(
            "div",
            { style: { ...S.histBox, marginTop: 18 } },
            h(
              "div",
              { style: { fontSize: 14, color: t.ink, lineHeight: 1.5 } },
              plural2(pendentes, "alteração ainda não foi enviada", "alterações ainda não foram enviadas"),
              ". Se você sair agora, elas serão perdidas.",
            ),
            h(
              "button",
              { style: { ...S.cta, marginTop: 12 }, disabled: saindo, onClick: sair },
              saindo ? "Saindo…" : "Sair mesmo assim",
            ),
            h("button", { style: S.ctaGhost, onClick: () => setConfirmando(false) }, "Voltar"),
          )
        : h(
            "button",
            {
              style: {
                ...S.ctaGhost,
                marginTop: 18,
                color: t.rose,
                borderColor: t.roseSoft,
                opacity: saindo ? 0.6 : 1,
              },
              disabled: saindo,
              onClick: () => (pendentes > 0 ? setConfirmando(true) : sair()),
            },
            saindo ? "Saindo…" : "Sair",
          ),
      erro && h("p", { style: S.erro }, erro),
    );
  }
  function SheetTrocarSenha({ aoFechar, aoTrocar, aoAvisar }) {
    const [atual, setAtual] = useState("");
    const [nova, setNova] = useState("");
    const [repetida, setRepetida] = useState("");
    const [erro, setErro] = useState("");
    const [salvando, setSalvando] = useState(false);
    const salvar = async () => {
      if (!atual || !nova) return setErro("Preencha a senha atual e a nova.");
      if (nova.length < SENHA_MIN) return setErro(\`A senha nova precisa ter pelo menos \${SENHA_MIN} caracteres.\`);
      if (nova !== repetida) return setErro("As duas senhas novas não são iguais.");
      setSalvando(true);
      setErro("");
      try {
        await aoTrocar(atual, nova);
        aoAvisar("Senha trocada");
        aoFechar();
      } catch (e) {
        setErro(textoDoErro(e));
        setSalvando(false);
      }
    };
    const campo = (rotulo, valor, mudar, completar, extra = {}) =>
      h(
        Fragment,
        null,
        h("label", { style: { ...S.label, marginTop: 14 } }, rotulo),
        h("input", {
          style: S.input,
          type: "password",
          value: valor,
          autoComplete: completar,
          onChange: (e) => {
            mudar(e.target.value);
            setErro("");
          },
          ...extra,
        }),
      );
    return h(
      Folha,
      { titulo: "Trocar minha senha", aoFechar },
      campo("Senha atual", atual, setAtual, "current-password"),
      campo(\`Senha nova (mínimo \${SENHA_MIN} caracteres)\`, nova, setNova, "new-password"),
      campo("Repita a senha nova", repetida, setRepetida, "new-password", {
        onKeyDown: (e) => e.key === "Enter" && salvar(),
      }),
      erro && h("p", { style: S.erro }, erro),
      h(
        "button",
        { style: { ...S.cta, marginTop: 20, opacity: salvando ? 0.6 : 1 }, disabled: salvando, onClick: salvar },
        salvando ? "Salvando…" : "Trocar a senha",
      ),
    );
  }
  function SheetEquipe({ aoFechar, equipe, meuEmail, aoAvisar }) {
    const [pessoas, setPessoas] = useState(null);
    const [erro, setErro] = useState("");
    const [email, setEmail] = useState("");
    const [senha, setSenha] = useState("");
    const [trabalhando, setTrabalhando] = useState(false);
    const [mexendo, setMexendo] = useState(null);
    const [papelNovo, setPapelNovo] = useState("equipe");
    const [novaSenha, setNovaSenha] = useState("");
    const carregar = async () => {
      try {
        setPessoas(await equipe.listar());
      } catch (e) {
        setErro(textoDoErro(e));
      }
    };
    useEffect(() => {
      carregar();
    }, []);
    const fazer = async (acao, aviso) => {
      setTrabalhando(true);
      setErro("");
      try {
        await acao();
        aoAvisar(aviso);
        await carregar();
        return true;
      } catch (e) {
        setErro(textoDoErro(e));
        return false;
      } finally {
        setTrabalhando(false);
      }
    };
    const adicionar = async () => {
      if (!email.trim() || !senha) return setErro("Preencha o e-mail e a senha da pessoa.");
      if (senha.length < SENHA_MIN) return setErro(\`A senha precisa ter pelo menos \${SENHA_MIN} caracteres.\`);
      if (
        await fazer(
          () => equipe.adicionar(email.trim(), senha, papelNovo),
          papelNovo === "dono" ? "Admin adicionada" : "Pessoa adicionada",
        )
      ) {
        setEmail("");
        setSenha("");
      }
    };
    const trocarSenha = async (pessoa) => {
      if (novaSenha.length < SENHA_MIN) return setErro(\`A senha precisa ter pelo menos \${SENHA_MIN} caracteres.\`);
      if (await fazer(() => equipe.redefinirSenha(pessoa, novaSenha), "Senha trocada. Ela precisa entrar de novo.")) {
        setMexendo(null);
        setNovaSenha("");
      }
    };
    const remover = async (pessoa) => {
      if (await fazer(() => equipe.remover(pessoa), "Pessoa removida")) setMexendo(null);
    };
    return h(
      Folha,
      { titulo: "Equipe do app", aoFechar },
      h(
        "p",
        { style: S.nota },
        "Cada pessoa entra com o próprio e-mail e senha. Equipe usa o app da live; admin vê tudo (fretes, pagamentos, relatórios, ajustes) e cuida da equipe. Para trocar o admin: adicione a pessoa nova como admin; depois, entrando com a conta nova, remova a antiga.",
      ),
      pessoas === null && !erro && h("p", { style: S.nota }, "Abrindo a lista…"),
      (pessoas || []).map((p) => {
        const eu = p.email === meuEmail;
        const aberta = mexendo && mexendo.email === p.email;
        return h(
          "div",
          { key: p.email, style: { borderBottom: \`1px solid \${t.line}\` } },
          h(
            "div",
            { style: { ...S.pessoa, borderBottom: "none" } },
            h("span", { style: S.pessoaEmail }, p.email, eu ? " (você)" : ""),
            h("span", { style: S.pessoaPapel }, p.papel === "dono" ? "admin" : "equipe"),
            !eu &&
              !aberta &&
              h(
                Fragment,
                null,
                h(
                  "button",
                  {
                    style: S.linkAcao,
                    onClick: () =>
                      fazer(
                        () => equipe.mudarPapel(p.email, p.papel === "dono" ? "equipe" : "dono"),
                        p.papel === "dono" ? "Agora é equipe" : "Agora é admin",
                      ),
                  },
                  p.papel === "dono" ? "Tirar admin" : "Tornar admin",
                ),
                h(
                  "button",
                  {
                    style: S.linkAcao,
                    onClick: () => {
                      setMexendo({ email: p.email, acao: "senha" });
                      setNovaSenha("");
                      setErro("");
                    },
                  },
                  "Nova senha",
                ),
                h(
                  "button",
                  {
                    style: S.linkAcao,
                    onClick: () => {
                      setMexendo({ email: p.email, acao: "remover" });
                      setErro("");
                    },
                  },
                  "Remover",
                ),
              ),
          ),
          aberta &&
            mexendo.acao === "senha" &&
            h(
              "div",
              { style: { paddingBottom: 14 } },
              h("input", {
                style: S.input,
                type: "password",
                autoComplete: "new-password",
                value: novaSenha,
                placeholder: \`Senha nova (mínimo \${SENHA_MIN} caracteres)\`,
                onChange: (e) => {
                  setNovaSenha(e.target.value);
                  setErro("");
                },
              }),
              h(
                "button",
                { style: { ...S.cta, marginTop: 10 }, disabled: trabalhando, onClick: () => trocarSenha(p.email) },
                "Salvar a senha nova",
              ),
              h("button", { style: S.ctaGhost, onClick: () => setMexendo(null) }, "Cancelar"),
            ),
          aberta &&
            mexendo.acao === "remover" &&
            h(
              "div",
              { style: { paddingBottom: 14 } },
              h(
                "p",
                { style: { ...S.nota, margin: "0 0 10px" } },
                "Remover ",
                p.email,
                "? A pessoa perde o acesso na hora.",
              ),
              h(
                "button",
                { style: { ...S.cta, background: t.rose }, disabled: trabalhando, onClick: () => remover(p.email) },
                "Remover",
              ),
              h("button", { style: S.ctaGhost, onClick: () => setMexendo(null) }, "Cancelar"),
            ),
        );
      }),
      h("label", { style: { ...S.label, marginTop: 22 } }, "Adicionar uma pessoa"),
      h(
        "div",
        { style: { display: "flex", gap: 8, marginBottom: 10 } },
        [
          ["equipe", "Equipe"],
          ["dono", "Admin"],
        ].map(([id, nome]) =>
          h(
            "button",
            {
              key: id,
              style: {
                ...S.ctaGhost,
                marginTop: 0,
                flex: 1,
                ...(papelNovo === id ? { borderColor: t.rose, color: t.rose, fontWeight: 500 } : {}),
              },
              "aria-pressed": papelNovo === id,
              onClick: () => setPapelNovo(id),
            },
            nome,
          ),
        ),
      ),
      h("input", {
        style: S.input,
        type: "email",
        inputMode: "email",
        autoCapitalize: "none",
        autoCorrect: "off",
        autoComplete: "off",
        value: email,
        placeholder: "E-mail dela",
        onChange: (e) => {
          setEmail(e.target.value);
          setErro("");
        },
      }),
      h("input", {
        style: { ...S.input, marginTop: 10 },
        type: "password",
        autoComplete: "new-password",
        value: senha,
        placeholder: \`Senha para ela (mínimo \${SENHA_MIN} caracteres)\`,
        onChange: (e) => {
          setSenha(e.target.value);
          setErro("");
        },
        onKeyDown: (e) => e.key === "Enter" && adicionar(),
      }),
      h(
        "p",
        { style: S.notaPequena },
        "Combine a senha com ela pessoalmente. Depois ela pode trocar em “Minha conta”.",
      ),
      erro && h("p", { style: S.erro }, erro),
      h(
        "button",
        {
          style: { ...S.cta, marginTop: 16, opacity: trabalhando ? 0.6 : 1 },
          disabled: trabalhando,
          onClick: adicionar,
        },
        "Adicionar",
      ),
    );
  }
  function SheetRestaurar({ aoFechar, aoImportar, aoAvisar }) {
    const area = useRef(null);
    const [arquivo, setArquivo] = useState(null);
    const [conferido, setConferido] = useState(null);
    const [erro, setErro] = useState("");
    const [progresso, setProgresso] = useState(null);
    const [pronto, setPronto] = useState("");
    const escolher = async (e) => {
      const arq = e.target.files && e.target.files[0];
      e.target.value = "";
      if (!arq) return;
      setErro("");
      setConferido(null);
      if (arq.size > 20 * 1024 * 1024) return setErro("Esse arquivo é grande demais para ser um backup do app.");
      try {
        setArquivo({ nome: arq.name, texto: await arq.text() });
      } catch {
        setErro("Não consegui ler esse arquivo.");
      }
    };
    const conferir = () => {
      setErro("");
      setPronto("");
      try {
        setConferido(lerBackup(arquivo ? arquivo.texto : area.current.value, todayKey()));
      } catch (e) {
        setConferido(null);
        setErro(e.message);
      }
    };
    const restaurar = async () => {
      setErro("");
      setProgresso({ feito: 0, total: 1 });
      try {
        await aoImportar(conferido, (feito, total) => setProgresso({ feito, total }));
        setPronto(
          \`Pronto: \${plural2(conferido.clientes.length, "cliente", "clientes")} e \${plural2(conferido.vendas.length, "venda", "vendas")} restauradas.\`,
        );
        aoAvisar("Backup restaurado");
        setConferido(null);
        setArquivo(null);
        if (area.current) area.current.value = "";
      } catch (e) {
        setErro(
          \`O envio parou: \${textoDoErro(e)} O que já foi enviado fica; você pode restaurar de novo sem duplicar nada.\`,
        );
      }
      setProgresso(null);
    };
    return h(
      Folha,
      { titulo: "Restaurar backup antigo", aoFechar },
      h(
        "p",
        { style: S.nota },
        "Use o arquivo (ou o texto) que o app antigo gerou em “Baixar backup dos dados”. As fotos das peças não vêm no backup antigo. Se uma cliente ou venda do backup já existir aqui, a do backup substitui a que está aqui.",
      ),
      h(
        "label",
        { style: S.fotoAdd },
        arquivo ? \`Arquivo: \${arquivo.nome}\` : "Escolher o arquivo do backup",
        h("input", {
          type: "file",
          accept: ".json,.txt,application/json,text/plain",
          style: { display: "none" },
          onChange: escolher,
        }),
      ),
      !arquivo &&
        h(
          Fragment,
          null,
          h("label", { style: { ...S.label, marginTop: 16 } }, "Ou cole o texto do backup aqui"),
          h("textarea", {
            ref: area,
            style: { ...S.exportTxt, height: 120, fontFamily: "monospace", fontSize: 12 },
            placeholder: "{ ... }",
            onInput: () => setConferido(null),
          }),
        ),
      conferido &&
        h(
          "div",
          { style: { ...S.histBox, marginTop: 16 } },
          h(
            "div",
            { style: { fontSize: 15, color: t.ink, lineHeight: 1.5 } },
            "Encontrei ",
            plural2(conferido.clientes.length, "cliente", "clientes"),
            " e ",
            plural2(conferido.vendas.length, "venda", "vendas"),
            ".",
            conferido.ignorados > 0 &&
              \` \${plural2(conferido.ignorados, "item foi ignorado", "itens foram ignorados")} por estar incompleto.\`,
          ),
          conferido.avisos.length > 0 &&
            h(
              "div",
              { style: { fontSize: 13, color: t.inkSoft, marginTop: 6 } },
              "Ex.: ",
              conferido.avisos.join("; "),
              ".",
            ),
        ),
      erro && h("p", { style: S.erro }, erro),
      pronto && h("p", { style: S.ok }, pronto),
      progresso &&
        h(
          "p",
          { style: S.notaPequena },
          "Enviando ",
          progresso.feito.toLocaleString("pt-BR"),
          " de ",
          progresso.total.toLocaleString("pt-BR"),
          "…",
        ),
      conferido
        ? h(
            "button",
            {
              style: { ...S.cta, marginTop: 18, opacity: progresso ? 0.6 : 1 },
              disabled: Boolean(progresso),
              onClick: restaurar,
            },
            progresso ? "Restaurando…" : "Restaurar agora",
          )
        : h("button", { style: { ...S.cta, marginTop: 18 }, onClick: conferir }, "Conferir o backup"),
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
      [0, 45, 90, 135, 180, 225, 270, 315].map((a) => h("path", { key: a, d: PETALA, transform: \`rotate(\${a})\` })),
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

  // app/telas/aviso-live.jsx
  var E = {
    linha: {
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 10,
      margin: "2px 20px 10px",
      padding: "8px 12px",
      background: t.surface,
      border: \`1px solid \${t.line}\`,
      borderRadius: 12,
      fontSize: 13.5,
      color: t.inkSoft,
    },
    bolinha: (ligada) => ({
      display: "inline-block",
      width: 8,
      height: 8,
      borderRadius: 4,
      marginRight: 8,
      background: ligada ? t.red : t.inkFaint,
      boxShadow: ligada ? \`0 0 0 3px \${t.redSoft}\` : "none",
    }),
    botao: (ligada) => ({
      flexShrink: 0,
      border: ligada ? \`1px solid \${t.line}\` : "none",
      background: ligada ? t.surface : t.rose,
      color: ligada ? t.ink : "#fff",
      borderRadius: 9,
      padding: "7px 11px",
      fontSize: 13.5,
      fontFamily: "inherit",
      fontWeight: 500,
    }),
  };
  function AvisoDeLive({ onFlash }) {
    const [live, setLive] = useState(null);
    const [ocupado, setOcupado] = useState(false);
    useEffect(() => {
      const ler = () => {
        if (navigator.onLine === false) return;
        fetch("/api/cliente/live", { credentials: "same-origin", cache: "no-store" })
          .then((r) => (r.ok ? r.json() : null))
          .then((j) => j && setLive(j))
          .catch(() => {});
      };
      ler();
      const i = setInterval(ler, 6e4);
      return () => clearInterval(i);
    }, []);
    const ligada = !!(live && live.aoVivo);
    const mudar = async () => {
      setOcupado(true);
      try {
        const r = await fetch("/api/app/live", {
          method: "POST",
          credentials: "same-origin",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ aoVivo: !ligada }),
        });
        const j = await r.json().catch(() => null);
        if (!r.ok || !j) throw new Error((j && j.erro) || "Não deu para mudar o aviso agora.");
        setLive(j);
        onFlash(j.aoVivo ? "As clientes veem que você está ao vivo" : "Aviso de live desligado");
      } catch (e) {
        onFlash(e.message === "Failed to fetch" ? "Sem internet: tente de novo." : e.message);
      }
      setOcupado(false);
    };
    if (!live) return null;
    return h(
      "div",
      { style: E.linha },
      h(
        "span",
        null,
        h("span", { style: E.bolinha(ligada) }),
        ligada ? "As clientes estão vendo que você está ao vivo" : "Aviso de live para as clientes: desligado",
      ),
      h(
        "button",
        { style: { ...E.botao(ligada), opacity: ocupado ? 0.6 : 1 }, disabled: ocupado, onClick: mudar },
        ligada ? "A live acabou" : "Estou ao vivo",
      ),
    );
  }

  // app/app.jsx
  var ABA_DO_ENDERECO = { "#live": "hoje", "#farm": "farm", "#calendario": "calendario", "#clientes": "clientes" };
  var ENDERECO_DA_ABA = { hoje: "#live", farm: "#farm", calendario: "#calendario", clientes: "#clientes" };
  var TITULO_DA_ABA = { hoje: "Live", farm: "Farm", calendario: "Calendário", clientes: "Clientes" };
  var alteracoes = (n) => \`\${n} \${n === 1 ? "alteração guardada" : "alterações guardadas"}\`;
  function FaixaDeConexao({ conexao, pendentes }) {
    if (conexao === "ok" && !pendentes) return null;
    let texto2;
    if (conexao === "sem-rede") {
      texto2 = pendentes
        ? \`Sem internet. \${alteracoes(pendentes)} no celular; \${pendentes === 1 ? "sobe sozinha" : "sobem sozinhas"} quando a conexão voltar.\`
        : "Sem internet. O que você lançar fica guardado no celular e sobe sozinho quando a conexão voltar.";
    } else if (conexao === "erro") {
      texto2 = \`O servidor não respondeu agora. Tentando de novo. \${pendentes ? \`\${alteracoes(pendentes)} no celular.\` : ""}\`;
    } else {
      texto2 = \`Enviando \${pendentes} \${pendentes === 1 ? "alteração" : "alterações"}…\`;
    }
    return h("div", { style: { ...S.faixa, ...(conexao === "erro" ? S.faixaErro : {}) }, role: "status" }, texto2);
  }
  function TelaSimples({ children }) {
    return h(
      "div",
      { style: { ...S.screen, alignItems: "center", justifyContent: "center", display: "flex", padding: 24 } },
      h(
        "div",
        { style: { textAlign: "center", fontFamily: sans, color: t.inkSoft, maxWidth: 340, lineHeight: 1.5 } },
        children,
      ),
    );
  }
  function resolverCliente(clientes, clienteId, nome) {
    if (clienteId) return { id: clienteId, nova: null };
    const existente = clientes.find((c) => norm(c.nome) === norm(nome));
    if (existente) return { id: existente.id, nova: null };
    const id = novoId();
    return { id, nova: { id, nome: (nome || "").trim(), whatsapp: "", preExistente: false, criadaEm: todayKey() } };
  }
  var gravarNova = ({ id, ...dados }) => ({ col: "clientes", id, op: "set", dados });
  var DIA_VALIDO = /^\\d{4}-\\d{2}-\\d{2}$/;
  function useEstado(cliente) {
    const [estado, setEstado] = useState(cliente.estado());
    useEffect(() => {
      setEstado(cliente.estado());
      return cliente.assinar(setEstado);
    }, [cliente]);
    return estado;
  }
  function App({ cliente }) {
    const estado = useEstado(cliente);
    const [tab, setTabBruta] = useState(() => ABA_DO_ENDERECO[location.hash] || "hoje");
    const setTab = (t2) => {
      setTabBruta(t2);
      if (ENDERECO_DA_ABA[t2] && location.hash !== ENDERECO_DA_ABA[t2])
        history.replaceState(null, "", ENDERECO_DA_ABA[t2]);
    };
    const [dia, setDia] = useState(todayKey());
    const [sheet, setSheet] = useState(null);
    const [backup, setBackup] = useState(null);
    const [exportar, setExportar] = useState(null);
    const [msg, setMsg] = useState(false);
    const [encerrar, setEncerrar] = useState(false);
    const [brinde, setBrinde] = useState(null);
    const [buscaLive, setBuscaLive] = useState("");
    const [conta, setConta] = useState(() => (location.hash === "#conta" ? "menu" : null));
    const [toast, setToast] = useState("");
    const relogioDoAviso = useRef(null);
    const flash = (texto2) => {
      setToast(texto2);
      clearTimeout(relogioDoAviso.current);
      relogioDoAviso.current = setTimeout(() => setToast(""), Math.max(2200, Math.min(7e3, texto2.length * 70)));
    };
    const numeroDoAviso = estado.aviso ? estado.aviso.n : 0;
    useEffect(() => {
      if (estado.aviso) flash(estado.aviso.texto);
    }, [numeroDoAviso]);
    useEffect(() => {
      const marcar = () => cliente.marcarAtividade();
      window.addEventListener("pointerdown", marcar, { passive: true });
      window.addEventListener("keydown", marcar);
      return () => {
        window.removeEventListener("pointerdown", marcar);
        window.removeEventListener("keydown", marcar);
      };
    }, [cliente]);
    const config = useMemo(() => ({ ...CONFIG_PADRAO, ...estado.config }), [estado.config]);
    const data = useMemo(() => {
      const primeira = {};
      estado.vendas.forEach((v) => {
        if (!primeira[v.clienteId] || v.data < primeira[v.clienteId]) primeira[v.clienteId] = v.data;
      });
      return {
        clientes: estado.clientes.map((c) => ({ ...c, primeiraCompra: primeira[c.id] || null })),
        vendas: estado.vendas,
        estampas: estado.estampas || [],
        config,
      };
    }, [estado.clientes, estado.vendas, estado.estampas, config]);
    const avisarErro = (e) => {
      console.error(e);
      flash("Não deu para salvar. Tente de novo.");
    };
    const gravar = async (ops) => {
      try {
        await cliente.gravar(ops);
        return true;
      } catch (e) {
        avisarErro(e);
        return false;
      }
    };
    const vendasDoDia = useMemo(() => data.vendas.filter((v) => v.data === dia), [data.vendas, dia]);
    const clientePorId = useMemo(() => {
      const m = {};
      data.clientes.forEach((c) => (m[c.id] = c));
      return m;
    }, [data.clientes]);
    const resumo = useMemo(() => calcResumo(data.vendas, data.clientes, dia), [data.vendas, data.clientes, dia]);
    const grupos = useMemo(() => agruparPorCliente(vendasDoDia, clientePorId), [vendasDoDia, clientePorId]);
    const gruposVisiveis = useMemo(() => {
      const q = norm(buscaLive);
      return q ? grupos.filter((g) => g.cliente && norm(g.cliente.nome).includes(q)) : grupos;
    }, [grupos, buscaLive]);
    const salvarVenda = async (form, vendaEditada) => {
      const novas = [];
      const lista = [...data.clientes];
      const r = resolverCliente(lista, form.clienteId, form.clienteNome);
      if (r.nova) {
        novas.push(r.nova);
        lista.push(r.nova);
      }
      const fila = (form.fila || []).map((f) => {
        const rf = resolverCliente(lista, f.clienteId, f.nome);
        if (rf.nova) {
          novas.push(rf.nova);
          lista.push(rf.nova);
        }
        const c = lista.find((x) => x.id === rf.id);
        return { nome: c ? c.nome : f.nome, clienteId: rf.id };
      });
      const id = vendaEditada ? vendaEditada.id : novoId();
      let temFoto = vendaEditada ? !!vendaEditada.temFoto : false;
      const ops = [];
      if (form.fotoMudou) {
        if (form.foto) {
          ops.push({ col: "fotos", id, op: "set", dados: { imagem: form.foto } });
          temFoto = true;
        } else {
          ops.push({ col: "fotos", id, op: "apagar" });
          temFoto = false;
        }
      }
      novas.forEach((c) => ops.push(gravarNova(c)));
      ops.push({
        col: "vendas",
        id,
        op: "set",
        dados: {
          data: vendaEditada ? vendaEditada.data : dia,
          criadaEm: vendaEditada ? vendaEditada.criadaEm : Date.now(),
          clienteId: r.id,
          codigo: form.codigo.trim(),
          peca: form.peca.trim(),
          valor: parseMoney(form.valor),
          pago: form.pago,
          fila,
          temFoto,
          // peça do Farm continua ligada à estampa (senão o estoque "voltaria")
          ...(vendaEditada && vendaEditada.estampaId
            ? { estampaId: vendaEditada.estampaId, tamanho: vendaEditada.tamanho }
            : {}),
        },
      });
      await gravar(ops);
      return r.id;
    };
    const salvarBrinde = async (g, { nome, valor }, existente) => {
      const ok = await gravar([
        {
          col: "vendas",
          id: existente ? existente.id : novoId(),
          op: "set",
          dados: {
            data: existente ? existente.data : dia,
            criadaEm: existente ? existente.criadaEm : Date.now(),
            clienteId: g.cliente.id,
            codigo: "",
            peca: nome,
            valor: -Math.abs(valor),
            pago: true,
            brinde: true,
            fila: [],
            temFoto: false,
          },
        },
      ]);
      if (ok) {
        flash(existente ? "Brinde atualizado" : \`Brinde dado para \${g.cliente.nome.split(" ")[0]}\`);
        setBrinde(null);
      }
    };
    const tirarBrinde = async (venda) => {
      if (await gravar([{ col: "vendas", id: venda.id, op: "apagar" }])) {
        flash("Brinde tirado");
        setBrinde(null);
      }
    };
    const salvarEstampa = (e) =>
      gravar([
        {
          col: "estampas",
          id: e.id || novoId(),
          op: "set",
          dados: {
            nome: e.nome,
            codigo: e.codigo || "",
            valor: e.valor,
            qtd: e.qtd,
            criadaEm: e.criadaEm || Date.now(),
          },
        },
      ]);
    const excluirEstampa = async (e) => {
      if (await gravar([{ col: "estampas", id: e.id, op: "apagar" }])) flash("Estampa apagada");
    };
    const venderEstampa = async (estampa, tamanho, nome, clienteId) => {
      const r = resolverCliente(data.clientes, clienteId, nome);
      const ops = [];
      if (r.nova) ops.push(gravarNova(r.nova));
      ops.push({
        col: "vendas",
        id: novoId(),
        op: "set",
        dados: {
          data: dia,
          criadaEm: Date.now(),
          clienteId: r.id,
          codigo: estampa.codigo || "",
          peca: \`\${estampa.nome} - \${tamanho}\`,
          valor: estampa.valor,
          pago: false,
          fila: [],
          temFoto: false,
          estampaId: estampa.id,
          tamanho,
        },
      });
      if (await gravar(ops)) flash(\`\${estampa.nome} \${tamanho} para \${nome}\`);
    };
    const passarFila = async (venda) => {
      const fila = venda.fila || [];
      if (fila.length === 0) return;
      const [proxima, ...resto] = fila;
      const r = resolverCliente(data.clientes, proxima.clienteId, proxima.nome);
      const ops = [];
      if (r.nova) ops.push(gravarNova(r.nova));
      ops.push({ col: "vendas", id: venda.id, op: "mesclar", dados: { clienteId: r.id, fila: resto, pago: false } });
      if (await gravar(ops)) flash(\`Peça passou para \${proxima.nome}\`);
    };
    const excluirVenda = async (id) => {
      if (
        await gravar([
          { col: "vendas", id, op: "apagar" },
          { col: "fotos", id, op: "apagar" },
        ])
      )
        flash("Peça excluída");
    };
    const mesclarClientes = async (deId, paraId) => {
      const de = data.clientes.find((c) => c.id === deId);
      const para = data.clientes.find((c) => c.id === paraId);
      if (!de || !para) return;
      if (estado.usuario && estado.usuario.papel === "dono") {
        try {
          await cliente.perfis.juntar(deId, paraId);
          await cliente.sincronizar();
          flash(\`\${de.nome} foi juntada em \${para.nome}\`);
        } catch (e) {
          flash(e.message || "Não consegui juntar agora. Confira a internet e tente de novo.");
        }
        return;
      }
      const ops = [];
      data.vendas.forEach((v) => {
        const naFila = (v.fila || []).some((f) => f.clienteId === deId);
        if (v.clienteId !== deId && !naFila) return;
        const fila = [];
        (v.fila || []).forEach((f) => {
          const id = f.clienteId === deId ? paraId : f.clienteId;
          if (fila.some((x) => x.clienteId === id)) return;
          fila.push({ nome: id === paraId ? para.nome : f.nome, clienteId: id });
        });
        ops.push({
          col: "vendas",
          id: v.id,
          op: "mesclar",
          dados: { clienteId: v.clienteId === deId ? paraId : v.clienteId, fila },
        });
      });
      ops.push({
        col: "clientes",
        id: paraId,
        op: "mesclar",
        dados: { whatsapp: para.whatsapp || de.whatsapp || "", preExistente: !!(para.preExistente || de.preExistente) },
      });
      ops.push({ col: "clientes", id: deId, op: "apagar" });
      if (await gravar(ops)) flash(\`\${de.nome} foi juntada em \${para.nome}\`);
    };
    const togglePago = (id, pago) => gravar([{ col: "vendas", id, op: "mesclar", dados: { pago: !pago } }]);
    const marcarPagas = (ids) =>
      ids.length
        ? gravar(ids.map((id) => ({ col: "vendas", id, op: "mesclar", dados: { pago: true } })))
        : Promise.resolve(true);
    const carregarFoto = (idVenda) => cliente.foto(idVenda);
    const exportarCliente = (g) => {
      const c = g.cliente;
      const todas = comprasDaCliente(data.vendas, c.id);
      setExportar({
        titulo: c.nome,
        whatsapp: c.whatsapp,
        opcoes: [
          {
            rotulo: "Desta live",
            texto: mensagemDaLive(g, dia, data.config),
            csv: csvVendas(g.vendas, data.clientes),
            arquivo: \`\${arquivoNome(c.nome)}-\${dia}.csv\`,
          },
          {
            rotulo: "Histórico dela",
            texto: mensagemHistorico(c, todas),
            csv: csvVendas(todas, data.clientes),
            arquivo: \`\${arquivoNome(c.nome)}-historico.csv\`,
          },
        ],
      });
    };
    const exportarDia = () => {
      setExportar({
        titulo: \`Live de \${dataCurta(dia)}\`,
        opcoes: [
          {
            rotulo: "Live do dia",
            texto: relatorioDoDia(grupos, dia, resumo),
            arquivo: \`live-\${dia}.xlsx\`,
            rotuloArquivo: "Baixar planilha da live (.xlsx)",
            gerarArquivo: () =>
              new Blob([planilhaDoDia(grupos, dataCurta(dia).replace(/\\//g, "-"))], {
                type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
              }),
          },
        ],
      });
    };
    const exportarTudo = () => {
      setExportar({
        titulo: "Histórico completo",
        opcoes: [
          {
            rotulo: "Tudo",
            texto: relatorioGeral(data.vendas, data.clientes),
            csv: csvVendas(data.vendas, data.clientes),
            arquivo: "historico-delas-pra-elas.csv",
          },
        ],
      });
    };
    const salvarCliente = async (c) => {
      const dados = {
        nome: c.nome,
        whatsapp: c.whatsapp || "",
        instagram: c.instagram || "",
        preExistente: !!c.preExistente,
      };
      if (DIA_VALIDO.test(c.criadaEm || "")) dados.criadaEm = c.criadaEm;
      else if (!c.id) dados.criadaEm = todayKey();
      const id = c.id || novoId();
      await gravar([{ col: "clientes", id, op: "mesclar", dados }]);
      return id;
    };
    const salvarConfig = (cfg) => gravar([{ col: "config", id: "geral", op: "mesclar", dados: cfg }]);
    if (estado.tela === "abrindo") return h(TelaSimples, null, "Abrindo…");
    if (estado.tela === "falha") {
      return h(
        TelaSimples,
        null,
        h("p", { style: { margin: "0 0 16px" } }, estado.falhaInicial),
        h("button", { style: S.cta, onClick: () => cliente.tentarDeNovo() }, "Tentar de novo"),
      );
    }
    if (estado.tela === "entrada") {
      return h(Entrada, {
        primeiroAcesso: estado.primeiroAcesso,
        sessaoPerdida: estado.sessaoPerdida,
        aoEntrar: cliente.entrar,
        aoCriar: cliente.criarPrimeiraConta,
      });
    }
    if (estado.tela === "carregando") {
      return h(
        TelaSimples,
        null,
        h(
          "p",
          { style: { margin: 0 } },
          estado.conexao === "ok" ? "Carregando os dados…" : "Sem conexão com o servidor. Tentando de novo…",
        ),
      );
    }
    return h(
      Moldura,
      { pagina: "app", ativo: tab, usuario: estado.usuario, aoNavegar: setTab, aoConta: () => setConta("menu") },
      h(
        "div",
        { style: S.screen },
        h(
          "div",
          { class: "painel-pagina", style: S.frame },
          h("h1", { class: "so-computador", style: S.tituloPagina }, TITULO_DA_ABA[tab]),
          h(
            "header",
            { class: "so-celular", style: S.header },
            h(
              "div",
              { style: S.brandRow },
              h("span", { style: S.brand }, "Delas para Elas"),
              h("button", { style: S.linkBtn, onClick: () => setConta("menu") }, "Conta"),
            ),
            h(
              "div",
              { style: S.tabs },
              h(
                "button",
                {
                  style: { ...S.tab, ...(tab === "hoje" ? S.tabOn : {}) },
                  onClick: () => setTab("hoje"),
                },
                "Live",
              ),
              h(
                "button",
                { style: { ...S.tab, ...(tab === "farm" ? S.tabOn : {}) }, onClick: () => setTab("farm") },
                "Farm",
              ),
              h(
                "button",
                {
                  style: { ...S.tab, ...(tab === "calendario" ? S.tabOn : {}) },
                  onClick: () => setTab("calendario"),
                },
                "Calendário",
              ),
              h(
                "button",
                {
                  style: { ...S.tab, ...(tab === "clientes" ? S.tabOn : {}) },
                  onClick: () => setTab("clientes"),
                },
                "Clientes",
              ),
              estado.usuario &&
                estado.usuario.papel === "dono" &&
                h(
                  Fragment,
                  null,
                  h("a", { style: { ...S.tab, textDecoration: "none" }, href: "/fretes.html" }, "Fretes"),
                  h("a", { style: { ...S.tab, textDecoration: "none" }, href: "/fretes.html#painel" }, "Painel"),
                ),
            ),
          ),
          h(FaixaDeConexao, { conexao: estado.conexao, pendentes: estado.pendentes }),
          tab === "hoje"
            ? h(
                Fragment,
                null,
                h(
                  "div",
                  { style: S.dateRow },
                  h(
                    "button",
                    { style: S.arrow, onClick: () => setDia(shiftKey(dia, -1)), "aria-label": "Dia anterior" },
                    "‹",
                  ),
                  h(
                    "div",
                    { style: { textAlign: "center" } },
                    h("button", { style: S.dateTxt, onClick: () => setTab("calendario") }, dateLabel(dia)),
                    dia !== todayKey() &&
                      h("button", { style: S.todayBtn, onClick: () => setDia(todayKey()) }, "voltar para hoje"),
                  ),
                  h(
                    "button",
                    {
                      style: { ...S.arrow, opacity: dia >= todayKey() ? 0.25 : 1 },
                      disabled: dia >= todayKey(),
                      onClick: () => setDia(shiftKey(dia, 1)),
                      "aria-label": "Próximo dia",
                    },
                    "›",
                  ),
                ),
                dia === todayKey() && h(AvisoDeLive, { onFlash: flash }),
                h(Resumo, { r: resumo }),
                h(
                  "main",
                  { style: S.list },
                  grupos.length === 0
                    ? h(
                        "div",
                        { style: S.empty },
                        h("p", { style: S.emptyTitle }, "Nenhuma peça lançada neste dia."),
                        h(
                          "p",
                          { style: S.emptyTxt },
                          "Toque em ",
                          h("strong", null, "Lançar peça"),
                          " assim que a primeira venda sair.",
                        ),
                      )
                    : h(
                        Fragment,
                        null,
                        grupos.length > 4 &&
                          h("input", {
                            style: { ...S.input, marginBottom: 12 },
                            value: buscaLive,
                            onChange: (e) => setBuscaLive(e.target.value),
                            placeholder: \`Buscar entre as \${grupos.length} clientes do dia\`,
                            "aria-label": "Buscar cliente na live",
                          }),
                        gruposVisiveis.length === 0 &&
                          h("p", { style: S.notaPequena }, "Nenhuma cliente com esse nome neste dia."),
                        gruposVisiveis.map((g) =>
                          h(GrupoCliente, {
                            key: g.cliente?.id || "x",
                            g,
                            dia,
                            onToggle: togglePago,
                            onEdit: (v) => setSheet({ mode: "edit", venda: v }),
                            onExportar: () => exportarCliente(g),
                            onBrinde: (venda) => setBrinde({ g, venda }),
                          }),
                        ),
                      ),
                  grupos.length > 0 &&
                    h(
                      Fragment,
                      null,
                      h(
                        "button",
                        { style: { ...S.ctaSecundario, marginTop: 8 }, onClick: () => setEncerrar(true) },
                        "Encerrar a live",
                      ),
                      h("button", { style: S.ctaGhost, onClick: exportarDia }, "Exportar relatório do dia"),
                    ),
                  h("div", { style: { height: 96 } }),
                ),
                h(
                  "div",
                  { class: "painel-doca", style: S.dock },
                  h("button", { style: S.cta, onClick: () => setSheet({ mode: "new" }) }, "Lançar peça"),
                ),
              )
            : tab === "farm"
              ? h(Farm, {
                  estampas: data.estampas || [],
                  vendas: data.vendas,
                  clientes: data.clientes,
                  onSalvar: salvarEstampa,
                  onExcluir: excluirEstampa,
                  onVender: venderEstampa,
                  onFlash: flash,
                })
              : tab === "calendario"
                ? h(Calendario, {
                    data,
                    dia,
                    onEscolher: (d) => {
                      setDia(d);
                      setTab("hoje");
                    },
                  })
                : h(Clientes, {
                    data,
                    dia,
                    onSave: salvarCliente,
                    onFlash: flash,
                    onExport: () => setBackup(JSON.stringify(data, null, 2)),
                    onExportTudo: exportarTudo,
                    onMesclar: mesclarClientes,
                    onEditarMensagem: () => setMsg(true),
                    perfis: estado.usuario && estado.usuario.papel === "dono" ? cliente.perfis : null,
                  }),
        ),
        sheet &&
          h(SheetVenda, {
            mode: sheet.mode,
            venda: sheet.venda,
            clientes: data.clientes,
            vendasDoDia,
            onClose: () => setSheet(null),
            onSave: salvarVenda,
            onDelete: excluirVenda,
            onPassar: passarFila,
            onFlash: flash,
            carregarFoto,
          }),
        exportar && h(SheetExport, { dados: exportar, onClose: () => setExportar(null), onFlash: flash }),
        msg &&
          h(SheetMensagem, {
            config: data.config || CONFIG_PADRAO,
            onClose: () => setMsg(false),
            onFlash: flash,
            onSave: salvarConfig,
          }),
        brinde &&
          h(SheetBrinde, {
            cliente: brinde.g.cliente,
            brinde: brinde.venda,
            onClose: () => setBrinde(null),
            onSalvar: (dados) => salvarBrinde(brinde.g, dados, brinde.venda),
            onTirar: () => tirarBrinde(brinde.venda),
          }),
        encerrar &&
          h(SheetEncerrar, {
            grupos,
            dia,
            config: data.config,
            onMarcarPago: marcarPagas,
            onExportarDia: () => {
              setEncerrar(false);
              exportarDia();
            },
            onClose: () => setEncerrar(false),
            onFlash: flash,
          }),
        backup && h(SheetBackup, { texto: backup, onClose: () => setBackup(null), onFlash: flash }),
        conta === "menu" &&
          h(SheetConta, {
            usuario: estado.usuario,
            pendentes: estado.pendentes,
            aoFechar: () => setConta(null),
            aoAbrir: setConta,
            aoSair: async () => {
              await cliente.sair();
              history.replaceState(null, "", "/");
            },
          }),
        conta === "senha" &&
          h(SheetTrocarSenha, { aoFechar: () => setConta(null), aoTrocar: cliente.trocarSenha, aoAvisar: flash }),
        conta === "equipe" &&
          h(SheetEquipe, {
            aoFechar: () => setConta(null),
            equipe: cliente.equipe,
            meuEmail: estado.usuario.email,
            aoAvisar: flash,
          }),
        conta === "restaurar" &&
          h(SheetRestaurar, { aoFechar: () => setConta(null), aoImportar: cliente.importarBackup, aoAvisar: flash }),
        toast && h("div", { style: S.toast }, toast),
      ),
    );
  }
  async function abrir() {
    carregarFontes();
    const cliente = criarCliente({ armazem: await criarArmazem() });
    createRoot(document.getElementById("app")).render(h(Barreira, null, h(App, { cliente })));
    cliente.iniciar();
  }
  abrir();
})();
`,
  },
};
