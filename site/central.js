/* central.js — a Minha central (área da cliente)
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
  var soDigitos = (v) => String(v || "").replace(/\D/g, "");
  var SEMANA = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];
  var dois = (n) => String(n).padStart(2, "0");
  var quando = (ms) => {
    if (!ms) return "";
    const d = new Date(ms - 3 * 36e5);
    return `${SEMANA[d.getUTCDay()]} ${dois(d.getUTCDate())}/${dois(d.getUTCMonth() + 1)} às ${dois(d.getUTCHours())}:${dois(d.getUTCMinutes())}`;
  };
  var dia = (iso) => (iso && /^\d{4}-\d{2}-\d{2}$/.test(iso) ? `${iso.slice(8, 10)}/${iso.slice(5, 7)}` : "");
  var dataMs = (ms) =>
    ms ? new Date(ms).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric" }) : "";
  var plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;
  var mascaraCep = (v) => {
    const d = soDigitos(v).slice(0, 8);
    return d.length > 5 ? `${d.slice(0, 5)}-${d.slice(5)}` : d;
  };
  var mascaraTel = (v) => {
    let d = soDigitos(v);
    if (d.length > 11 && d.startsWith("55")) d = d.slice(2);
    d = d.slice(0, 11);
    if (d.length > 6) return `(${d.slice(0, 2)}) ${d.slice(2, d.length - 4)}-${d.slice(d.length - 4)}`;
    if (d.length > 2) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
    return d;
  };
  var mascaraCpf = (v) => {
    const d = soDigitos(v).slice(0, 11);
    if (d.length > 9) return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6, 9)}-${d.slice(9)}`;
    if (d.length > 6) return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6)}`;
    if (d.length > 3) return `${d.slice(0, 3)}.${d.slice(3)}`;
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
    soDigitos(tel).length >= 10 ? `https://wa.me/55${soDigitos(tel).replace(/^55/, "")}` : "";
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
      r = await fetch(`/api/cliente${caminho}`, opcoes);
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
      { transform: `scale(${escala})` },
      [0, 45, 90, 135, 180, 225, 270, 315].map((a) =>
        h("path", { key: a, class: "traco", "stroke-width": fio, d: PETALA, transform: `rotate(${a})` }),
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
          transform: `rotate(${i * 22.5})`,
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
          texto: resta ? `${e.message} (${plural(resta, "tentativa restante", "tentativas restantes")})` : e.message,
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
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email.trim()))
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
            { class: `aviso ${msg.tipo}`, role: msg.tipo === "erro" ? "alert" : "status" },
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
    const l = f.lista;
    if (l && ABERTOS_LISTA.includes(f.status) && agora < l.divulgacao)
      return { txt: "Na lista da semana", cor: "neutro" };
    switch (f.status) {
      case "criado":
        return { txt: "Falta escolher o frete", cor: "", acao: "Escolher o frete" };
      case "aguardando_pagamento":
        return p && p.status === "pending" && p.expiraEm && p.expiraEm < agora
          ? { txt: "O pagamento venceu", cor: "", acao: "Gerar o pagamento de novo" }
          : { txt: "Esperando o pagamento", cor: "rosa", acao: "Pagar agora" };
      case "pago":
        return f.tipo === "pecas" ? { txt: "Peças pagas", cor: "verde" } : { txt: "Preparando pacote", cor: "verde" };
      case "etiqueta":
        return f.despachadoEm
          ? { txt: "Despachado — aguardando o bip da transportadora", cor: "verde" }
          : { txt: "Preparando pacote", cor: "verde" };
      case "postado":
        return { txt: "Postado", cor: "verde" };
      case "entregue":
        return { txt: "Entregue", cor: "neutro" };
      case "quitado":
        return { txt: "Peças pagas", cor: "verde" };
      case "cancelado":
        return { txt: "Cancelado", cor: "neutro" };
      default:
        return { txt: f.status, cor: "neutro" };
    }
  }
  var ABERTOS = ["criado", "aguardando_pagamento"];
  var ABERTOS_LISTA = ["criado", "aguardando_pagamento"];
  var A_CAMINHO = ["pago", "etiqueta", "postado"];
  var PASSOS = ["Frete pago", "Preparando pacote", "Postado", "Em trânsito", "Saiu para entrega", "Entregue"];
  var PASSO_DO_STATUS = { pago: 1, etiqueta: 1, postado: 3, entregue: 6 };
  function Trilha({ status }) {
    const i = PASSO_DO_STATUS[status] ?? 0;
    return h(
      "ol",
      { class: "trilha", "aria-label": "Andamento do envio" },
      PASSOS.map((nome, n) =>
        h(
          "li",
          { key: nome, class: n < i ? "feito" : n === i ? "agora" : "", "aria-current": n === i ? "step" : void 0 },
          nome,
        ),
      ),
    );
  }
  function Etiqueta({ p, marcada, aoMarcar, fixa }) {
    const sub = [
      p.pago && !p.brinde && "Paga (na sacolinha)",
      p.codigo && `cód. ${p.codigo}`,
      p.pagando ? "já está num pagamento aberto" : p.noFrete && "já está num link de frete",
      p.pago && p.prazoEnvio && !p.prazoVencido && `envio até ${dia(p.prazoEnvio)}`,
    ]
      .filter(Boolean)
      .join(", ");
    if (fixa || p.brinde) {
      return h(
        "li",
        null,
        h(
          "div",
          { class: `etiqueta fixa ${p.brinde ? "brinde" : ""}` },
          h(
            "span",
            { class: "nome" },
            p.nome,
            h("small", null, p.brinde ? "Brinde da loja: desconta no seu pagamento" : sub),
          ),
          h("span", { class: "preco" }, p.brinde ? `− ${brl(-p.valorCentavos)}` : brl(p.valorCentavos)),
        ),
      );
    }
    return h(
      "li",
      null,
      h(
        "label",
        { class: `etiqueta ${marcada ? "marcada" : ""}` },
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
    const l = f.lista;
    const esperando = !!(l && agora < l.divulgacao);
    const link = linkSeguro(f.link);
    const total = f.servico ? f.pecasCentavos + f.servico.precoCentavos : f.pecasCentavos;
    if (f.tipo === "envio") {
      return h(
        "article",
        { class: "cartao destaque" },
        h("span", { class: `selo-status ${s.cor}` }, s.txt),
        h("h3", null, "Meu envio"),
        h(
          "p",
          { class: "meta" },
          plural(f.itens.length, "peça paga", "peças pagas"),
          " no pacote",
          f.servico
            ? `, frete ${f.servico.empresa} ${f.servico.nome} (até ${plural(f.servico.prazoDias, "dia útil", "dias úteis")})`
            : ", frete ainda não escolhido",
        ),
        l && esperando
          ? h(
              "p",
              { class: "texto" },
              "A cotação do frete sai ",
              h("strong", null, quando(l.divulgacao)),
              ". Aí é só voltar aqui, escolher a transportadora e pagar até ",
              quando(l.pagamento),
              ".",
            )
          : h(
              "p",
              { class: "valor" },
              f.servico ? `${brl(f.servico.precoCentavos)} de frete` : "Falta escolher o frete",
            ),
        l &&
          !esperando &&
          !l.atrasada &&
          h(
            "p",
            { class: "texto" },
            "Pague o frete até ",
            h("strong", null, quando(l.pagamento)),
            " para ir na coleta de ",
            quando(l.coleta),
            ".",
          ),
        l &&
          l.atrasada &&
          h(
            "p",
            { class: "aviso atencao" },
            "O prazo desta semana passou. Ainda dá para pagar, mas o pacote sai na próxima coleta.",
          ),
        link && !esperando && h("a", { class: "botao", href: link }, s.acao || "Abrir"),
      );
    }
    return h(
      "article",
      { class: "cartao destaque" },
      h("span", { class: `selo-status ${s.cor}` }, s.txt),
      h("h3", null, "Minha cotação"),
      h(
        "p",
        { class: "meta" },
        plural(f.pecas.length, "peça", "peças"),
        f.servico
          ? `, frete ${f.servico.empresa} ${f.servico.nome} (${brl(f.servico.precoCentavos)}, até ${plural(f.servico.prazoDias, "dia útil", "dias úteis")})`
          : ", frete ainda não escolhido",
        f.descontoCentavos ? `, brinde de ${brl(f.descontoCentavos)} descontado` : "",
      ),
      h("p", { class: "valor" }, f.servico ? `${brl(total)} no total` : `${brl(f.pecasCentavos)} em peças + o frete`),
      link && h("a", { class: "botao", href: link }, s.acao || "Abrir"),
    );
  }
  function useMarcadas(lista) {
    const [marcadas, setMarcadas] = useState(() => new Set(lista.map((p) => p.id)));
    const alternar = (id) =>
      setMarcadas((m) => {
        const n = new Set(m);
        if (n.has(id)) n.delete(id);
        else n.add(id);
        return n;
      });
    return [lista.filter((p) => marcadas.has(p.id)), marcadas, alternar];
  }
  function porLiveDe(lista) {
    const grupos = /* @__PURE__ */ new Map();
    for (const p of lista) {
      if (!grupos.has(p.data)) grupos.set(p.data, []);
      grupos.get(p.data).push(p);
    }
    return [...grupos.entries()];
  }
  function Etiquetas({ lista, marcadas, aoMarcar, fixa }) {
    return porLiveDe(lista).map(([data, pecas]) =>
      h(
        "div",
        { key: data },
        h("p", { class: "live" }, "Live de ", dia(data)),
        h(
          "ul",
          { class: "etiquetas" },
          pecas.map((p) => h(Etiqueta, { key: p.id, p, marcada: marcadas && marcadas.has(p.id), aoMarcar, fixa })),
        ),
      ),
    );
  }
  function Aviso({ erro }) {
    if (!erro) return null;
    return h(
      "div",
      { class: "aviso erro", role: "alert" },
      erro.texto,
      erro.link && h("a", { class: "botao", href: erro.link }, "Continuar no pagamento aberto"),
    );
  }
  function PagamentoDePecasAberto({ f, agora, aoContinuar, ocupado }) {
    const s = situacao(f, agora);
    return h(
      "article",
      { class: "cartao destaque" },
      h("span", { class: `selo-status ${s.cor}` }, s.txt),
      h("h3", null, "Pagamento das peças"),
      h(
        "p",
        { class: "meta" },
        plural(f.pecas.length, "peça", "peças"),
        f.descontoCentavos ? `, brinde de ${brl(f.descontoCentavos)} descontado` : "",
      ),
      h("p", { class: "valor" }, brl(f.pecasCentavos)),
      h(
        "button",
        { class: "botao", type: "button", disabled: ocupado, onClick: aoContinuar },
        ocupado ? "Abrindo…" : "Continuar o pagamento",
      ),
    );
  }
  function Sacolinha({ dados, recarregar, irPara }) {
    const agora = Date.now();
    const aPagar = dados.pecas.filter((p) => !p.pago && !p.brinde && p.valorCentavos > 0);
    const brindes = dados.pecas.filter((p) => p.brinde && !p.brindeUsado);
    const pagas = dados.pecas.filter((p) => p.pago && !p.brinde && !p.enviada && !p.noEnvio);
    const prontas = pagas.filter((p) => !p.prazoVencido);
    const vencidas = pagas.filter((p) => p.prazoVencido);
    const cobrancas = dados.fretes.filter((f) => f.tipo === "pecas" && ABERTOS.includes(f.status));
    const envios = dados.fretes.filter((f) => f.tipo !== "pecas" && ABERTOS.includes(f.status));
    const [escolhidas, marcadas, alternar] = useMarcadas(aPagar);
    const [paraEnviar, marcadasEnvio, alternarEnvio] = useMarcadas(prontas);
    const [ocupado, setOcupado] = useState("");
    const [erro, setErro] = useState(null);
    const [erroEnvio, setErroEnvio] = useState(null);
    const soma = escolhidas.reduce((t, p) => t + p.valorCentavos, 0);
    const desconto = descontoDosBrindes(brindes, soma);
    const prazo =
      prontas
        .map((p) => p.prazoEnvio)
        .filter(Boolean)
        .sort()[0] || "";
    const lista = dados.loja.lista;
    const fechadoAgora = !!(lista && !lista.recebendo);
    async function pagarPecas(ids) {
      setOcupado("pecas");
      setErro(null);
      try {
        const r = await chamar("POST", "/pagar-pecas", { vendaIds: ids });
        const destino = linkSeguro(r.url);
        if (destino) location.assign(destino);
        else {
          setOcupado("");
          recarregar();
        }
      } catch (e) {
        setErro({ texto: e.message });
        setOcupado("");
        if (e.codigo === "sem_cpf") irPara("perfil");
      }
    }
    async function pedirEnvio() {
      setOcupado("envio");
      setErroEnvio(null);
      try {
        const jaPedidas = dados.pecas
          .filter(
            (p) =>
              p.pago &&
              p.noEnvio &&
              !p.enviada &&
              dados.fretes.some((f) => f.id === p.noEnvio && f.status === "criado"),
          )
          .map((p) => p.id);
        const r = await chamar("POST", "/envio", {
          vendaIds: [.../* @__PURE__ */ new Set([...paraEnviar.map((p) => p.id), ...jaPedidas])],
        });
        const destino = linkSeguro(r.link);
        if (r.lista && !r.lista.liberada) {
          setOcupado("");
          recarregar();
        } else if (destino) location.assign(destino);
        else recarregar();
      } catch (e) {
        setErroEnvio({ texto: e.message, link: e.extra && linkSeguro(e.extra.link) });
        setOcupado("");
      }
    }
    const nome = dados.cliente.primeiroNome;
    const nada = !aPagar.length && !pagas.length && !cobrancas.length && !envios.length;
    return h(
      Fragment,
      null,
      h("h1", { class: "ola" }, nome ? `Oi, ${nome}` : "Oi"),
      h(
        "p",
        { class: "lead" },
        aPagar.length > 0 &&
          h(
            Fragment,
            null,
            h("strong", null, plural(aPagar.length, "peça esperando", "peças esperando")),
            " pagamento, somando ",
            h("strong", null, brl(aPagar.reduce((t, p) => t + p.valorCentavos, 0))),
            ".",
            " ",
          ),
        prontas.length > 0 &&
          h(
            Fragment,
            null,
            h("strong", null, plural(prontas.length, "peça paga", "peças pagas")),
            " esperando você pedir o envio",
            prazo ? ` até ${dia(prazo)}` : "",
            ".",
          ),
        !aPagar.length && !prontas.length && "Sua sacolinha está vazia por enquanto.",
      ),
      cobrancas.map((f) =>
        h(PagamentoDePecasAberto, {
          key: f.id,
          f,
          agora,
          ocupado: ocupado === "pecas",
          aoContinuar: () => pagarPecas(f.pecaIds),
        }),
      ),
      envios.map((f) => h(FreteAberto, { key: f.id, f, agora })),
      aPagar.length > 0 &&
        h(
          "section",
          { "aria-labelledby": "t-pagar" },
          h("h2", { class: "secao", id: "t-pagar" }, "Peças para pagar"),
          h(
            "p",
            { class: "texto" },
            "Pague as peças agora, pelo site: Pix, cartão de crédito ou débito. O envio você pede depois, quando quiser juntar as compras",
            dados.loja.prazoEnvioDias
              ? `, em até ${plural(dados.loja.prazoEnvioDias, "dia", "dias")} depois de cada live`
              : "",
            ".",
          ),
          h(Etiquetas, { lista: aPagar, marcadas, aoMarcar: alternar }),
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
          dados.loja.podePagarPecas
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
                  {
                    class: "botao",
                    type: "button",
                    disabled: !!ocupado || !escolhidas.length,
                    onClick: () => pagarPecas(escolhidas.map((p) => p.id)),
                  },
                  ocupado === "pecas"
                    ? "Abrindo o pagamento…"
                    : escolhidas.length
                      ? "Pagar as peças"
                      : "Escolha uma peça",
                ),
              )
            : h("p", { class: "aviso atencao" }, "Por enquanto a loja manda o pagamento pelo WhatsApp."),
          h(Aviso, { erro }),
        ),
      pagas.length > 0 &&
        h(
          "section",
          { "aria-labelledby": "t-envio" },
          h("h2", { class: "secao", id: "t-envio" }, "Pagas, na sacolinha"),
          prontas.length > 0 &&
            h(
              Fragment,
              null,
              h(
                "p",
                { class: "texto" },
                "Suas peças pagas ficam guardadas aqui o tempo que precisar. Quando quiser receber, peça o envio: vai tudo no mesmo pacote. ",
                prazo ? `Peça o envio até ${dia(prazo)}. ` : "",
                lista
                  ? lista.recebendo
                    ? `Os pedidos desta semana fecham ${quando(lista.fechamento)}. A cotação do frete sai ${quando(lista.divulgacao)}: você escolhe a transportadora e paga só o frete até ${quando(lista.pagamento)}.`
                    : ""
                  : "Na próxima tela você digita o CEP, escolhe o frete e paga só o frete.",
              ),
              h(Etiquetas, { lista: prontas, marcadas: marcadasEnvio, aoMarcar: alternarEnvio }),
              dados.loja.podePedirFrete
                ? h(
                    "div",
                    { class: "fechamento" },
                    h(
                      "p",
                      { class: "a-pagar" },
                      h("span", null, plural(paraEnviar.length, "peça no pacote", "peças no pacote")),
                    ),
                    h(
                      "button",
                      {
                        class: "botao",
                        type: "button",
                        disabled: !!ocupado || !paraEnviar.length || fechadoAgora,
                        onClick: pedirEnvio,
                      },
                      ocupado === "envio"
                        ? "Preparando…"
                        : paraEnviar.length
                          ? "Pedir envio da minha sacolinha"
                          : "Escolha uma peça",
                    ),
                  )
                : h("p", { class: "aviso atencao" }, "Por enquanto a loja combina o envio pelo WhatsApp."),
              fechadoAgora &&
                h(
                  "p",
                  { class: "aviso", role: "status" },
                  "Os pedidos de envio estão fechados agora",
                  lista.abertura > agora ? `. Abrem ${quando(lista.abertura)}` : "",
                  ". Suas peças pagas continuam guardadas na sacolinha.",
                ),
              h(Aviso, { erro: erroEnvio }),
            ),
          vencidas.length > 0 &&
            h(
              "details",
              { class: "historico" },
              h("summary", null, "Prazo de envio encerrado (", vencidas.length, ")"),
              h(
                "p",
                { class: "texto" },
                "O prazo para pedir o envio destas peças já passou. Fale com a loja pelo WhatsApp para combinar.",
              ),
              h(Etiquetas, { lista: vencidas, fixa: true }),
            ),
        ),
      nada &&
        h(
          "div",
          { class: "vazio" },
          h("strong", null, "Nada por aqui agora"),
          "Quando você comprar numa live, as peças aparecem aqui: você paga pelo site e depois pede o envio.",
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
    const noPacote = [...f.pecas, ...(f.itens || [])];
    const r = f.rastreio;
    const urlRastreio = r && linkSeguro(r.url);
    return h(
      "article",
      { class: "cartao" },
      h("span", { class: `selo-status ${s.cor}` }, s.txt),
      h("h3", null, f.servico ? `${f.servico.empresa} ${f.servico.nome}` : "Envio"),
      h(
        "p",
        { class: "meta" },
        plural(noPacote.length, "peça", "peças"),
        f.cidade ? ` para ${f.cidade}/${f.uf}` : "",
        ", pedido em ",
        dataMs(f.criadoEm),
        f.status === "entregue" && r && r.entregueEm ? `, entregue em ${dataMs(r.entregueEm)}` : "",
      ),
      h(Trilha, { status: f.status }),
      f.lista &&
        ["pago", "etiqueta"].includes(f.status) &&
        !f.despachadoEm &&
        h("p", { class: "texto" }, "Sai na coleta de ", quando(f.lista.coleta), "."),
      f.status === "etiqueta" &&
        f.despachadoEm > 0 &&
        h(
          "p",
          { class: "texto" },
          "Entregue à transportadora ",
          quando(f.despachadoEm),
          ". O rastreio começa a andar quando a transportadora registrar o pacote.",
        ),
      (f.status === "postado" || f.status === "entregue") &&
        r &&
        r.postadoEm > 0 &&
        h("p", { class: "texto" }, "Postado ", quando(r.postadoEm), "."),
      f.status === "postado" &&
        h(
          "p",
          { class: "texto" },
          "Os detalhes do caminho (em trânsito, saiu para entrega) aparecem no rastreio da transportadora.",
        ),
      r &&
        r.codigo &&
        h(
          "div",
          { class: "rastreio" },
          h("span", null, "Rastreio ", h("code", null, r.codigo)),
          h(
            "button",
            {
              class: "link",
              type: "button",
              onClick: (e) => {
                const b = e.currentTarget;
                navigator.clipboard
                  .writeText(r.codigo)
                  .then(() => (b.textContent = "Copiado"))
                  .catch(() => (b.textContent = "Não deu para copiar"));
              },
            },
            "Copiar",
          ),
          urlRastreio && h("a", { href: urlRastreio, target: "_blank", rel: "noopener noreferrer" }, "Acompanhar"),
        ),
      noPacote.length > 0 &&
        h(
          "details",
          { class: "historico" },
          h("summary", null, "O que vai na caixa"),
          h(
            "ul",
            { class: "lista-simples" },
            noPacote.map((p, i) => h("li", { key: i }, h("span", null, p.nome), h("span", null, brl(p.valorCentavos)))),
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
        caminho.length ? `${plural(caminho.length, "pacote", "pacotes")} a caminho.` : "Nenhum pacote a caminho agora.",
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
          ? `Você já pagou ${brl(totalPago)} por aqui, em ${plural(pagos.length, "pagamento", "pagamentos")}.`
          : "Os pagamentos feitos pela central aparecem aqui.",
      ),
      comPagamento.map((f) => {
        const ehPecas = f.tipo === "pecas";
        const s = situacao(f, agora);
        const aberto = ABERTOS.includes(f.status);
        const link = linkSeguro(f.link);
        return h(
          "article",
          { class: `cartao ${aberto ? "destaque" : ""}`, key: f.id },
          h(
            "span",
            { class: `selo-status ${aberto ? s.cor : "verde"}` },
            aberto ? s.txt : `Pago em ${dataMs(f.pagamento.pagoEm || f.atualizadoEm)}`,
          ),
          h("h3", null, brl(f.pagamento.valorCentavos)),
          h(
            "p",
            { class: "meta" },
            f.pecas.length
              ? `${plural(f.pecas.length, "peça", "peças")} (${brl(f.pecasCentavos)})`
              : f.itens && f.itens.length
                ? `Frete de ${plural(f.itens.length, "peça paga", "peças pagas")}`
                : "Só o frete",
            f.servico ? ` + frete ${f.servico.empresa} ${f.servico.nome} (${brl(f.servico.precoCentavos)})` : "",
            f.descontoCentavos ? `, com brinde de ${brl(f.descontoCentavos)}` : "",
          ),
          aberto && link && h("a", { class: "botao", href: link }, s.acao),
          aberto && ehPecas && h("a", { class: "botao", href: "#sacolinha" }, "Continuar na sacolinha"),
        );
      }),
      !comPagamento.length &&
        h(
          "div",
          { class: "vazio" },
          h("strong", null, "Nenhum pagamento ainda"),
          "Quando você pagar as peças ou o frete pelo site, o recibo fica guardado aqui.",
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
        const r = await chamar("GET", `/cep/${d}`);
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
            h("label", { class: "rotulo", for: "p-cpf" }, c.temCpf ? `CPF (${c.cpf})` : "CPF"),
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
        msg && h("p", { class: `aviso ${msg.tipo}`, role: msg.tipo === "erro" ? "alert" : "status" }, msg.texto),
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
      msg && h("p", { class: `aviso ${msg.tipo}`, role: msg.tipo === "erro" ? "alert" : "status" }, msg.texto),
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
      if (location.hash !== `#${id}`) location.hash = id;
      setAba(id);
      window.scrollTo(0, 0);
    };
    const temAberto =
      dados.fretes.some((f) => ABERTOS.includes(f.status)) ||
      dados.pecas.some(
        (p) => !p.brinde && p.valorCentavos > 0 && (!p.pago || (!p.enviada && !p.noEnvio && !p.prazoVencido)),
      );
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
    async function carregar(conferir) {
      try {
        const dados = conferir === true ? await chamar("POST", "/conferir", {}) : await chamar("GET", "/painel");
        setEstado({ tela: "central", dados });
      } catch (e) {
        if (e.http === 401) setEstado({ tela: "entrada" });
        else setEstado({ tela: "falha", msg: e.message });
      }
    }
    useEffect(() => {
      carregar(true);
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
