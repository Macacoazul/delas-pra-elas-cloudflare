/**
 * Delas pra Elas — site-fretes-3.js
 * Parte do site, guardada como texto: o código da tela de Fretes — parte 3 de 4 do arquivo /fretes.js.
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
    etag: "9cfb06eeba6e36ab",
    parte: 3,
    de: 4,
    corpo: `      const site = d.siteUrl.trim().replace(/\\/+$/, "");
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
          (d.siteUrl.trim().replace(/\\/+$/, "") || window.location.origin) + "/minha-central",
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
    const webhook = \`\${(config.siteUrl || window.location.origin).replace(/\\/+$/, "")}/api/mp/webhook\`;
    const me = status && status.melhorEnvio;
    const mp = status && status.mercadoPago;
    const as = status && status.asaas;
    const webhookAsaas = \`\${(config.siteUrl || window.location.origin).replace(/\\/+$/, "")}/api/asaas/webhook\`;
    const origemDoSite = (config.siteUrl || window.location.origin).replace(/\\/+$/, "");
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
            h(Selo, { ok: me.configurado }, me.configurado ? \`Token salvo \${me.final}\` : "Sem token"),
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
            h(Selo, { ok: as.configurado }, as.configurado ? \`Chave salva \${as.final}\` : "Sem chave"),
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
            h(Selo, { ok: mp.configurado }, mp.configurado ? \`Credencial salva \${mp.final}\` : "Sem credencial"),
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
        gg && h(Selo, { ok: gg.configurado }, gg.configurado ? \`Ligado (segredo \${gg.segredoFinal})\` : "Desligado"),
        h(
          "p",
          { style: S2.ajuda },
          "No Google Cloud Console: APIs e serviços → Credenciais → Criar credenciais → ID do cliente OAuth → Aplicativo da Web. Em “URIs de redirecionamento autorizados”, cole exatamente:",
        ),
        h(LinhaCopiavel, {
          texto: \`\${origemDoSite}/api/cliente/google/retorno\`,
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
          gg && gg.configurado ? \`(atual: \${gg.clientId.slice(0, 14)}…)\` : "",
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
            h(Selo, { ok: rs.configurado }, rs.configurado ? \`Chave salva \${rs.final}\` : "Sem chave"),
            " ",
            h(
              Selo,
              { ok: !!rs.remetente },
              rs.remetente ? \`assinado por \${rs.remetente}\` : "falta o remetente (Ajustes)",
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

  // app/fretes/fretes.jsx
  var primeiroNome2 = (s) =>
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
  var SECOES_DA_LOJA = ["painel", "pagamentos", "fretes", "relatorios"];
  var TITULOS_DA_LOJA = {
    painel: "Painel",
    pagamentos: "Pagamentos",
    fretes: "Fretes e postagens",
`,
  },
};
