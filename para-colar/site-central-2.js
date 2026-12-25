/**
 * Delas pra Elas — site-central-2.js
 * Parte do site, guardada como texto: o código da Minha central, a área da cliente (central.js) — parte 2 de 2 do
 * arquivo /central.js.
 *
 * Arquivo gerado por "npm run colar" (o texto de verdade fica nas pastas src/, app/ e site/ do projeto).
 * Cole o arquivo INTEIRO, num arquivo com o nome site-central-2.js no editor do Cloudflare. Não precisa mudar nada nele.
 *
 * O texto de cada página fica entre crases. As barras invertidas que aparecem antes de crases e de ${ são só o jeito
 * de escrever esse texto aqui dentro: o Worker entrega a página sem elas, igual ao arquivo da pasta site/.
 * "etag" é o código de verificação da página inteira (/api/saude confere se o texto colado bate com ele).
 */
export default {
  "/central.js": {
    tipo: "text/javascript; charset=utf-8",
    etag: "9a9c104ac9aae909",
    parte: 2,
    de: 2,
    corpo: `        { key: data },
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
      h("span", { class: \`selo-status \${s.cor}\` }, s.txt),
      h("h3", null, "Pagamento das peças"),
      h(
        "p",
        { class: "meta" },
        plural(f.pecas.length, "peça", "peças"),
        f.descontoCentavos ? \`, brinde de \${brl(f.descontoCentavos)} descontado\` : "",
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
      h("h1", { class: "ola" }, nome ? \`Oi, \${nome}\` : "Oi"),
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
            prazo ? \` até \${dia(prazo)}\` : "",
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
              ? \`, em até \${plural(dados.loja.prazoEnvioDias, "dia", "dias")} depois de cada live\`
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
                prazo ? \`Peça o envio até \${dia(prazo)}. \` : "",
                lista
                  ? lista.recebendo
                    ? \`Os pedidos desta semana fecham \${quando(lista.fechamento)}. A cotação do frete sai \${quando(lista.divulgacao)}: você escolhe a transportadora e paga só o frete até \${quando(lista.pagamento)}.\`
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
                  lista.abertura > agora ? \`. Abrem \${quando(lista.abertura)}\` : "",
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
      h("span", { class: \`selo-status \${s.cor}\` }, s.txt),
      h("h3", null, f.servico ? \`\${f.servico.empresa} \${f.servico.nome}\` : "Envio"),
      h(
        "p",
        { class: "meta" },
        plural(noPacote.length, "peça", "peças"),
        f.cidade ? \` para \${f.cidade}/\${f.uf}\` : "",
        ", pedido em ",
        dataMs(f.criadoEm),
        f.status === "entregue" && r && r.entregueEm ? \`, entregue em \${dataMs(r.entregueEm)}\` : "",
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
        caminho.length ? \`\${plural(caminho.length, "pacote", "pacotes")} a caminho.\` : "Nenhum pacote a caminho agora.",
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
          ? \`Você já pagou \${brl(totalPago)} por aqui, em \${plural(pagos.length, "pagamento", "pagamentos")}.\`
          : "Os pagamentos feitos pela central aparecem aqui.",
      ),
      comPagamento.map((f) => {
        const ehPecas = f.tipo === "pecas";
        const s = situacao(f, agora);
        const aberto = ABERTOS.includes(f.status);
        const link = linkSeguro(f.link);
        return h(
          "article",
          { class: \`cartao \${aberto ? "destaque" : ""}\`, key: f.id },
          h(
            "span",
            { class: \`selo-status \${aberto ? s.cor : "verde"}\` },
            aberto ? s.txt : \`Pago em \${dataMs(f.pagamento.pagoEm || f.atualizadoEm)}\`,
          ),
          h("h3", null, brl(f.pagamento.valorCentavos)),
          h(
            "p",
            { class: "meta" },
            f.pecas.length
              ? \`\${plural(f.pecas.length, "peça", "peças")} (\${brl(f.pecasCentavos)})\`
              : f.itens && f.itens.length
                ? \`Frete de \${plural(f.itens.length, "peça paga", "peças pagas")}\`
                : "Só o frete",
            f.servico ? \` + frete \${f.servico.empresa} \${f.servico.nome} (\${brl(f.servico.precoCentavos)})\` : "",
            f.descontoCentavos ? \`, com brinde de \${brl(f.descontoCentavos)}\` : "",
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
        const r = await chamar("GET", \`/cep/\${d}\`);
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
            h("label", { class: "rotulo", for: "p-cpf" }, c.temCpf ? \`CPF (\${c.cpf})\` : "CPF"),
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
        msg && h("p", { class: \`aviso \${msg.tipo}\`, role: msg.tipo === "erro" ? "alert" : "status" }, msg.texto),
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
      msg && h("p", { class: \`aviso \${msg.tipo}\`, role: msg.tipo === "erro" ? "alert" : "status" }, msg.texto),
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
      if (location.hash !== \`#\${id}\`) location.hash = id;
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
`,
  },
};
