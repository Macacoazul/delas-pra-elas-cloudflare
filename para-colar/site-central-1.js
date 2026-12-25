/**
 * Delas pra Elas — site-central-1.js
 * Parte do site, guardada como texto: o código da Minha central, a área da cliente (central.js) — parte 1 de 2 do
 * arquivo /central.js.
 *
 * Arquivo gerado por "npm run colar" (o texto de verdade fica nas pastas src/, app/ e site/ do projeto).
 * Cole o arquivo INTEIRO, num arquivo com o nome site-central-1.js no editor do Cloudflare. Não precisa mudar nada nele.
 *
 * O texto de cada página fica entre crases. As barras invertidas que aparecem antes de crases e de ${ são só o jeito
 * de escrever esse texto aqui dentro: o Worker entrega a página sem elas, igual ao arquivo da pasta site/.
 * "etag" é o código de verificação da página inteira (/api/saude confere se o texto colado bate com ele).
 */
export default {
  "/central.js": {
    tipo: "text/javascript; charset=utf-8",
    etag: "9a9c104ac9aae909",
    parte: 1,
    de: 2,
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
  var SEMANA = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];
  var dois = (n) => String(n).padStart(2, "0");
  var quando = (ms) => {
    if (!ms) return "";
    const d = new Date(ms - 3 * 36e5);
    return \`\${SEMANA[d.getUTCDay()]} \${dois(d.getUTCDate())}/\${dois(d.getUTCMonth() + 1)} às \${dois(d.getUTCHours())}:\${dois(d.getUTCMinutes())}\`;
  };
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
      p.codigo && \`cód. \${p.codigo}\`,
      p.pagando ? "já está num pagamento aberto" : p.noFrete && "já está num link de frete",
      p.pago && p.prazoEnvio && !p.prazoVencido && \`envio até \${dia(p.prazoEnvio)}\`,
    ]
      .filter(Boolean)
      .join(", ");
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
    const l = f.lista;
    const esperando = !!(l && agora < l.divulgacao);
    const link = linkSeguro(f.link);
    const total = f.servico ? f.pecasCentavos + f.servico.precoCentavos : f.pecasCentavos;
    if (f.tipo === "envio") {
      return h(
        "article",
        { class: "cartao destaque" },
        h("span", { class: \`selo-status \${s.cor}\` }, s.txt),
        h("h3", null, "Meu envio"),
        h(
          "p",
          { class: "meta" },
          plural(f.itens.length, "peça paga", "peças pagas"),
          " no pacote",
          f.servico
            ? \`, frete \${f.servico.empresa} \${f.servico.nome} (até \${plural(f.servico.prazoDias, "dia útil", "dias úteis")})\`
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
              f.servico ? \`\${brl(f.servico.precoCentavos)} de frete\` : "Falta escolher o frete",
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
`,
  },
};
