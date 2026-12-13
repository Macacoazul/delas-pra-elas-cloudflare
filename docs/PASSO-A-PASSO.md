# Passo a passo: colocar o app no ar (sem terminal)

Tempo: cerca de 30 minutos, tudo no navegador, só no **Cloudflare** (conta grátis, sem cartão). Os nomes dos botões mudam de vez em quando; procure o mais parecido.

## 1. Criar o Worker

Cloudflare → **Workers & Pages** → **Create** → **Create Worker** → nome `delas-pra-elas` → **Deploy** (pode publicar o "Hello World"; vamos trocar o código).

## 2. Criar o banco D1 e ligar ao Worker

1. **Storage & Databases → D1 SQL Database → Create** → nome `delas-pra-elas`.
2. No Worker: **Settings → Bindings → Add → D1 database** → *Variable name* **`DB`** (exatamente assim, maiúsculas) → escolha o banco `delas-pra-elas`.

As tabelas são criadas sozinhas no primeiro acesso.

## 3. Cadastrar os dois segredos

Worker → **Settings → Variables and Secrets → Add** (tipo **Secret**, não "Text"):

| Nome | O que colocar |
|---|---|
| `SEGREDO` | uma frase longa e aleatória, **pelo menos 20 caracteres** (assina o login e criptografa os dados sensíveis). Guarde num gerenciador de senhas. **Se perder ou trocar, os tokens e dados criptografados deixam de abrir** (você cola os tokens de novo em Fretes → Conexões) e todos precisam entrar de novo. |
| `ADMIN_SENHA` | uma senha só para criar a **primeira conta** (passo 6). Depois dela criada você pode apagar este segredo. |

## 4. Colar os 13 arquivos

Worker → **Edit code**. Crie um arquivo para cada item abaixo, **com exatamente este nome**, e cole o conteúdo do arquivo de mesmo nome da pasta `para-colar`. Faça na ordem; o `worker.js` é o principal (já existe, é só trocar o conteúdo).

`worker.js` · `base.js` · `servicos.js` · `negocio.js` · `servidor.js` · `site-paginas.js` · `site-biblioteca.js` · `site-live-1.js` · `site-live-2.js` · `site-live-3.js` · `site-fretes-1.js` · `site-fretes-2.js` · `site-fretes-3.js`

Clique em **Deploy**. Se o painel reclamar de algum arquivo, quase sempre foi um trecho colado pela metade: apague o conteúdo e cole de novo, inteiro.

## 5. Agendar a rotina automática

Worker → **Settings → Trigger Events → Cron Triggers → Add** → `*/30 * * * *` (a cada 30 minutos). Ela confere Pix pendentes e o rastreio.

## 6. Primeiro acesso

1. Abra o endereço do Worker (`https://delas-pra-elas.SEU-USUARIO.workers.dev`).
2. Na tela **Primeiro acesso**, informe a chave de instalação (o `ADMIN_SENHA`), seu e-mail e a senha da dona (mínimo 8 caracteres).
3. Depois do primeiro acesso, apague o segredo `ADMIN_SENHA` (opcional, mas recomendado).
4. Em **Conta → Equipe do app** cadastre as outras pessoas (e-mail + senha provisória). Elas usam o app da live; **Fretes só aparece para a dona**.

## 7. Trazer os dados do app antigo

No app antigo: **Baixar backup dos dados** (tela de clientes). No novo: **Conta → Restaurar backup antigo**, escolha o arquivo e toque em **Conferir** e depois **Restaurar agora**.

- Se uma cliente ou venda do backup já existir aqui, a do backup substitui a daqui.
- Se o envio parar no meio, restaure de novo: nada é duplicado.
- **As fotos das peças não vêm no backup antigo.**

## 8. Conferir se está tudo certo

Abra `https://SEU-ENDERECO/api/saude`. Devem aparecer quatro `true`: `ok`, `banco`, `segredo`, `site`.

| Apareceu `false` em | Significa | O que fazer |
|---|---|---|
| `banco` | O D1 não está ligado como `DB` | Refaça o passo 2 |
| `segredo` | `SEGREDO` ausente ou com menos de 20 caracteres | Refaça o passo 3 |
| `site` | Falta ou ficou truncado algum arquivo `site-*.js` | Cole de novo os 7 arquivos do site |

Para qualquer erro, veja Worker → **Logs** (Observability): lá aparece qual página ou etapa falhou, sem tokens nem CPF.

## 9. Ligar os Fretes

Tudo em **Fretes** (aba, só para a dona):

1. **Ajustes**: preencha CEP de origem, caixas, remetente e **Endereço do seu site** (o endereço do Worker).
2. **Conexões**: cole o token do Melhor Envio e, do provedor de pagamento escolhido, a chave da API do **Asaas** (e o token do aviso) — ou o Access Token do Mercado Pago e a assinatura secreta do webhook. Veja `GUIA-INTEGRACAO-APIS.md`.
3. No painel do **Asaas**, cadastre o webhook `https://SEU-ENDERECO/api/asaas/webhook` (veja a seção 2-A do `GUIA-INTEGRACAO-APIS.md`). Se usar o Mercado Pago, o endereço é `https://SEU-ENDERECO/api/mp/webhook` (evento *Pagamentos*).
4. **Primeiro teste** sem risco: use o ambiente **sandbox** do Melhor Envio e, no Mercado Pago, um frete de valor baixo.

## 10. Atualizar depois

Quando receber arquivos novos, cole só os que mudaram (mesmo nome) e clique em **Deploy**. Os dados no D1 não são mexidos.

## Caminho mais seguro: publicar pelo GitHub (sem colar arquivos)

O editor do painel pode falhar com tantos arquivos (erro `No such module`). Pelo GitHub o Cloudflare lê a pasta inteira do repositório e publica sozinho a cada alteração. O `wrangler.toml` já liga o banco `DB`, o cron e o `main`.

1. Cloudflare → **Workers & Pages → Create → Import a repository** (ou *Connect to Git*) → autorize o GitHub → escolha este repositório.
2. Nome do Worker: **`delas-pra-elas`** (precisa ser igual ao `name` do `wrangler.toml`). Deixe *Build command* vazio e *Deploy command* `npx wrangler deploy`. Clique em **Save and Deploy**.
3. Worker → **Settings → Variables and Secrets** → tipo **Secret**: `SEGREDO` (mínimo 20 caracteres) e `ADMIN_SENHA`. Depois, **Deploy** de novo, para o Worker ler os segredos.
4. Para usar o seu domínio: **Settings → Domains & Routes → Add → Custom domain** (ex.: `brecho.favo.net.br`).
5. Confira `https://SEU-ENDERECO/api/saude` (quatro `true`) e faça o **Primeiro acesso** (passo 6 acima).

O `database_id` do `wrangler.toml` é o do banco `delas-pra-elas` da conta. Se criar outro banco, troque o número e envie para o GitHub.

## Plano B: pelo terminal

Com Node instalado: `npm install`, `npx wrangler login`, `npx wrangler d1 create delas-pra-elas` (copie o `database_id` para o `wrangler.toml`), `npx wrangler secret put SEGREDO`, `npx wrangler secret put ADMIN_SENHA`, `npx wrangler deploy`.

## Versão 2 — peças + frete numa cobrança só (Pix, crédito, débito)

Esta versão fica na branch **`v2-pagamento-completo`**; a `main` continua com o frete só por Pix.

**Para testar sem mexer no site de verdade:** Cloudflare → o Worker → **Settings → Builds → Branch control** → em *Non-production branch builds* deixe ligado. Cada envio para a branch gera um endereço de prévia (`...workers.dev`) com o mesmo banco e os mesmos segredos. Quando estiver satisfeita, faça o **merge** da branch na `main` (GitHub → *Pull requests*) e o Cloudflare publica no endereço oficial.

**Depois de publicar a versão 2:**
1. **Fretes → Ajustes → Como a cliente paga**: deixe *Pix, crédito e débito*; defina *Parcelas no cartão (até)* e *Parcelar só a partir de* (R$ 120, como no seu aviso). Preencha o **Endereço do seu site** (https) — sem ele o Mercado Pago não avisa o pagamento nem leva a cliente de volta ao link.
2. **No Mercado Pago** (conta que recebe): ative o *parcelamento sem juros* nas vezes que quiser assumir (as outras parcelas têm o acréscimo da operadora, mostrado à cliente). O webhook de *Pagamentos* é o mesmo de antes.
3. **Primeiro teste real, de valor baixo:** lance uma peça de R$ 1 para uma cliente de teste, **Novo frete** → deixe a peça marcada → envie o link para você mesma → pague com Pix ou cartão. Confira: o frete vira *Pago*, a peça vira *paga* no app e o Mercado Pago mostra a cobrança. Depois devolva o valor pelo painel do Mercado Pago.
