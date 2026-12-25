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
    etag: "c0cb1eee6f139322",
    parte: 3,
    de: 4,
    corpo: `          onChange: (e) => mudarRem("cep", mascaraCep(e.target.value)),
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
                      "aria-label": \`\${rotulo}: dia\`,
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
                    "aria-label": \`\${rotulo}: hora\`,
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

  // app/fretes/semana.jsx
  var FUSO = 3 * 36e5;
  var dois = (n) => String(n).padStart(2, "0");
  var SEMANA = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];
  function paraCampo2(ms) {
    if (!ms) return "";
    const d = new Date(ms - FUSO);
    return \`\${d.getUTCFullYear()}-\${dois(d.getUTCMonth() + 1)}-\${dois(d.getUTCDate())}T\${dois(d.getUTCHours())}:\${dois(d.getUTCMinutes())}\`;
  }
  function doCampo(v) {
    const m = /^(\\d{4})-(\\d{2})-(\\d{2})T(\\d{2}):(\\d{2})$/.exec(v || "");
    return m ? Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]) + FUSO : NaN;
  }
  function quandoBr(ms) {
    if (!ms) return "";
    const d = new Date(ms - FUSO);
    return \`\${SEMANA[d.getUTCDay()]} \${dois(d.getUTCDate())}/\${dois(d.getUTCMonth() + 1)} às \${dois(d.getUTCHours())}:\${dois(d.getUTCMinutes())}\`;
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
        const serv = f.servico ? \`\${escapar(f.servico.empresa)} \${escapar(f.servico.nome)}\` : "—";
        return \`<tr><td>\${i + 1}</td><td><strong>\${escapar(f.clienteNome)}</strong><br><small>\${escapar(f.whatsapp || "")}</small></td><td>\${escapar([f.cidade, f.uf].filter(Boolean).join("/") || "—")}</td><td>\${pecas || "—"}</td><td>\${serv}</td><td>\${escapar(s.txt)}\${f.rastreio && f.rastreio.codigo ? \`<br><small>\${escapar(f.rastreio.codigo)}</small>\` : ""}</td><td class="ok"></td></tr>\`;
      })
      .join("");
    const w = window.open("", "_blank");
    if (!w) return false;
    w.document
      .write(\`<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>\${escapar(lista.nome)}</title><style>
    body{font-family:system-ui,sans-serif;color:#222;margin:24px}h1{font-size:22px;margin:0 0 4px}p{margin:0 0 14px;font-size:13px;color:#555}
    table{width:100%;border-collapse:collapse;font-size:13px}th,td{border:1px solid #bbb;padding:6px 8px;text-align:left;vertical-align:top}
    th{background:#f2f2f2}td.ok{width:34px}small{color:#666}@media print{body{margin:10mm}}</style></head><body>
    <h1>\${escapar(lista.nome)}</h1>
    <p>Abertura \${escapar(quandoBr(lista.abertura))} · Fechamento \${escapar(quandoBr(lista.fechamento))} · Cotações \${escapar(quandoBr(lista.divulgacao))} · Pagamento até \${escapar(quandoBr(lista.pagamento))} · Coleta \${escapar(quandoBr(lista.coleta))} · \${pedidos.length} \${pedidos.length === 1 ? "pedido" : "pedidos"}</p>
    <table><thead><tr><th>#</th><th>Cliente</th><th>Cidade</th><th>Peças</th><th>Transportadora</th><th>Situação</th><th>✓</th></tr></thead><tbody>\${linhas || '<tr><td colspan="7">Nenhum pedido nesta lista.</td></tr>'}</tbody></table>
    <script>window.onload=function(){window.print()}<\\/script></body></html>\`);
    w.document.close();
    return true;
  }
  var C = {
    cartao: {
      background: t.surface,
      border: \`1px solid \${t.line}\`,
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
      border: \`1px solid \${t.line}\`,
      borderRadius: 22,
      padding: "10px 16px",
      fontSize: 14,
      color: t.ink,
      fontFamily: "inherit",
      cursor: "pointer",
    },
    btnEscuro: {
      background: t.ink,
      border: \`1px solid \${t.ink}\`,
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
      borderTop: \`1px solid \${t.line}\`,
    },
    pedido: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      gap: 10,
      width: "100%",
      background: "none",
      border: "none",
      borderTop: \`1px solid \${t.line}\`,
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
      if (!window.confirm(\`Fechar "\${lista.nome}" agora? Os próximos pedidos de envio vão para a lista seguinte.\`))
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
        h("label", { style: S2.label, htmlFor: \`lista-\${k}\` }, rotulo),
        h("input", {
          id: \`lista-\${k}\`,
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
                  f.cidade ? \` · \${f.cidade}/\${f.uf}\` : "",
                  f.servico ? \` · \${f.servico.empresa} \${f.servico.nome}\` : "",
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
      border: \`1px solid \${t.line}\`,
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
    pecas: { listStyle: "none", margin: "10px 0 0", padding: 0, borderTop: \`1px solid \${t.line}\` },
    peca: {
      display: "flex",
      justifyContent: "space-between",
      gap: 10,
      fontSize: 14,
      padding: "7px 0",
      borderBottom: \`1px solid \${t.line}\`,
      color: t.ink,
    },
    acoes: { display: "flex", gap: 8, flexWrap: "wrap", marginTop: 12 },
    btn: { ...S2.ctaGhost, marginTop: 0, width: "auto", flex: "1 1 160px", padding: "11px 14px", fontSize: 14 },
    btnForte: { ...S2.cta, marginTop: 0, width: "auto", flex: "1 1 160px", padding: "11px 14px", fontSize: 14 },
  };
  var primeiroNome2 = (s) =>
    String(s || "")
      .trim()
      .split(/\\s+/)[0] || "";
  var dataBr = (iso) => (/^\\d{4}-\\d{2}-\\d{2}$/.test(iso || "") ? \`\${iso.slice(8, 10)}/\${iso.slice(5, 7)}\` : "");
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
                    \`Oi \${primeiroNome2(c.nome)}! Suas peças pagas estão guardadas na sacolinha. Quando quiser receber, é só pedir o envio na Minha central.\`,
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
    const destino = f.cidade ? \`\${f.cidade}/\${f.uf}\` : "";
    const imprimir2 = async () => {
      const janela = window.open("", "_blank");
      setOcupado("imprimir");
      try {
        const r = await chamar("urlEtiqueta", { freteId: f.id });
        if (janela && /^https:\\/\\//.test(r.url)) janela.location.href = r.url;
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
          f.servico ? \`\${f.servico.empresa} \${f.servico.nome}\` : "",
          destino,
          f.pagamento && f.pagamento.pagoEm ? \`pago \${dataHora(f.pagamento.pagoEm)}\` : "",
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
`,
  },
};
