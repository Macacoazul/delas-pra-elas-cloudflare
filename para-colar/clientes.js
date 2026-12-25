/**
 * Delas pra Elas — clientes.js
 * O login da equipe e as clientes: perfil cifrado (e-mail, CPF, endereço), importação da planilha e a área da
 * cliente.
 *
 * Arquivo gerado por "npm run colar" (o texto de verdade fica nas pastas src/, app/ e site/ do projeto).
 * Cole o arquivo INTEIRO, num arquivo com o nome clientes.js no editor do Cloudflare. Não precisa mudar nada nele.
 *
 * Dentro, nesta ordem: acesso.js, perfis.js, login-cliente.js, central.js, live.js.
 * Cada bloco é um arquivo de src/ (o mesmo código, com os comentários); o que um arquivo exporta, o bloco entrega
 * no "return" do fim; o que um arquivo importa, o bloco pega do bloco de origem no começo.
 */
import { cripto_js, dados_js, http_js, listas_js, util_js } from './base.js';
import { fretes_js } from './negocio.js';
import { viacep_js } from './servicos.js';

/* ────────────────────────────────────────────────────────────────────────────────────────────────────
 * acesso_js  —  o arquivo src/acesso.js (o código abaixo é o do arquivo, sem alteração)
 * ──────────────────────────────────────────────────────────────────────────────────────────────────── */
export const acesso_js = (() => {
/**
 * Quem pode entrar: contas (e-mail + senha), sessão por cookie e proteção contra tentativa de adivinhar senha.
 *
 *  - Senhas NUNCA são guardadas: o banco guarda uma assinatura HMAC-SHA256 da senha, feita com uma chave que só existe no
 *    SEGREDO do Worker (fora do banco) e com um "sal" próprio de cada conta. Quem copiar o banco não consegue testar senhas.
 *  - A sessão é um cookie assinado com outra chave do mesmo SEGREDO: HttpOnly (o JavaScript da página não lê),
 *    Secure (só por https) e SameSite=Strict (outros sites não conseguem usá-lo).
 *  - Trocar a senha ou remover a pessoa invalida na hora todas as sessões dela (campo `sv` da conta).
 *  - Errou a senha demais? Fica bloqueado por 15 minutos (por e-mail e por endereço de internet).
 *
 * Papéis: "dono" (tudo, inclusive Fretes e cadastro da equipe) e "equipe" (o app da live).
 */
const { assinar, assinaturaConfere, bytesAleatorios, chaveDerivada, paraBase64Url, deBase64UrlEstrito, sha256Hex, textosIguais } = cripto_js;
const { ErroNegocio } = dados_js;
const { emailValido } = util_js;

const COOKIE_DA_SESSAO = 'dpe_sessao';
const DURACAO_DA_SESSAO_S = 14 * 24 * 3600;
const JANELA_MS = 15 * 60 * 1000;
const MAX_FALHAS_POR_EMAIL = 6;
const MAX_FALHAS_POR_IP = 40;
const SENHA_MIN = 8;
const SENHA_MAX = 200;
const MAX_PESSOAS = 20;
const SAL_FALSO = 'AAAAAAAAAAAAAAAAAAAAAA';

/** Versão inicial de uma conta nova: sorteada, para que uma sessão antiga nunca "volte a valer" se alguém for removida e recriada. */
const novaVersao = () => 1 + (bytesAleatorios(4).reduce((total, byte) => total * 256 + byte, 0) % 1_000_000_000);

const SEM_ACESSO = () => new ErroNegocio('credenciais_invalidas', 'E-mail ou senha não confere.', 401);

/** E-mail limpo e em minúsculas. Só aceita texto: lista, objeto ou número viram '' (e-mail inválido). */
const normalizarEmail = (v) => (typeof v === 'string' ? v.trim().toLowerCase() : '');

function exigirSenhaBoa(senha, email) {
  if (typeof senha !== 'string' || senha.length < SENHA_MIN) throw new ErroNegocio('senha_curta', `A senha precisa ter pelo menos ${SENHA_MIN} caracteres.`, 400);
  if (senha.length > SENHA_MAX) throw new ErroNegocio('senha_longa', 'A senha é grande demais.', 400);
  if (email && senha.toLowerCase() === email) throw new ErroNegocio('senha_fraca', 'A senha não pode ser igual ao e-mail.', 400);
}

function exigirEmail(v) {
  const e = normalizarEmail(v);
  if (!emailValido(e)) throw new ErroNegocio('email_invalido', 'Esse e-mail não parece válido.', 400);
  return e;
}

async function assinaturaDaSenha(ctx, sal, senha) {
  return assinar(await chaveDerivada(ctx.segredo, 'senha-v1'), `${sal}\u0000${senha}`);
}

/* ── limite de tentativas ─────────────────────────────────── */
async function estaBloqueado(ctx, chave, maximo) {
  const l = await ctx.d1.prepare('SELECT n, ate FROM limites WHERE chave = ?').bind(chave).first();
  return Boolean(l && l.ate > ctx.now() && l.n >= maximo);
}

async function registrarFalha(ctx, chave) {
  const agora = ctx.now();
  await ctx.d1
    .prepare(
      `INSERT INTO limites (chave, n, ate) VALUES (?1, 1, ?2 + ?3)
       ON CONFLICT (chave) DO UPDATE SET
         n = CASE WHEN limites.ate <= ?2 THEN 1 ELSE limites.n + 1 END,
         ate = CASE WHEN limites.ate <= ?2 THEN ?2 + ?3 ELSE limites.ate END`,
    )
    .bind(chave, agora, JANELA_MS)
    .run();
}

async function zerarFalhas(ctx, chave) {
  await ctx.d1.prepare('DELETE FROM limites WHERE chave = ?').bind(chave).run();
}

async function chavesDeLimite(email, ip) {
  return { porEmail: `login:e:${(await sha256Hex(email)).slice(0, 32)}`, porIp: `login:i:${String(ip || 'sem-ip').slice(0, 64)}` };
}

async function exigirSemBloqueio(ctx, chaves) {
  if ((await estaBloqueado(ctx, chaves.porEmail, MAX_FALHAS_POR_EMAIL)) || (await estaBloqueado(ctx, chaves.porIp, MAX_FALHAS_POR_IP))) {
    throw new ErroNegocio('muitas_tentativas', 'Muitas tentativas. Espere uns 15 minutos e tente de novo.', 429);
  }
}

/* ── sessão ───────────────────────────────────────────────── */
async function criarSessao(ctx, usuario) {
  const corpo = paraBase64Url(new TextEncoder().encode(JSON.stringify({ e: usuario.email, x: Math.floor(ctx.now() / 1000) + DURACAO_DA_SESSAO_S, v: usuario.sv })));
  const sessao = `v1.${corpo}`;
  return `${sessao}.${await assinar(await chaveDerivada(ctx.segredo, 'sessao-v1'), sessao)}`;
}

function valorDoCookie(cabecalho, nome) {
  for (const parte of String(cabecalho || '').split(';')) {
    const i = parte.indexOf('=');
    if (i > 0 && parte.slice(0, i).trim() === nome) return parte.slice(i + 1).trim();
  }
  return '';
}

/** Quem está logado neste pedido (ou null). Confere assinatura, validade e se a conta ainda existe com a mesma versão.
 *  Devolve também `sv` (versão da conta) e `expira` (segundos desde 1970), usados para renovar a sessão. */
async function usuarioDaSessao(ctx, cabecalhoCookie) {
  const m = /^(v1\.[A-Za-z0-9_-]{10,400})\.([A-Za-z0-9_-]{40,50})$/.exec(valorDoCookie(cabecalhoCookie, COOKIE_DA_SESSAO));
  if (!m) return null;
  if (!(await assinaturaConfere(await chaveDerivada(ctx.segredo, 'sessao-v1'), m[1], m[2]))) return null;
  let p;
  try {
    p = JSON.parse(new TextDecoder().decode(deBase64UrlEstrito(m[1].slice(3))));
  } catch {
    return null;
  }
  if (!p || typeof p.e !== 'string' || !Number.isFinite(p.x) || p.x * 1000 < ctx.now()) return null;
  const u = await ctx.d1.prepare('SELECT email, papel, sv FROM usuarios WHERE email = ?').bind(p.e).first();
  if (!u || u.sv !== p.v) return null;
  return { email: u.email, papel: u.papel, sv: u.sv, expira: p.x };
}

/** Cabeçalho Set-Cookie. `seguro`: só false em teste local (http). */
function cookieDeSessao(token, seguro) {
  return `${COOKIE_DA_SESSAO}=${token}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${DURACAO_DA_SESSAO_S}${seguro ? '; Secure' : ''}`;
}
function cookieDeSaida(seguro) {
  return `${COOKIE_DA_SESSAO}=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0${seguro ? '; Secure' : ''}`;
}

/* ── entrar / primeiro acesso ─────────────────────────────── */
async function quantasPessoas(ctx) {
  const r = await ctx.d1.prepare('SELECT COUNT(*) AS n FROM usuarios').first();
  return Number(r && r.n) || 0;
}

async function entrar(ctx, { email, senha, ip }) {
  const e = normalizarEmail(email);
  if (!emailValido(e) || typeof senha !== 'string' || !senha || senha.length > SENHA_MAX) throw SEM_ACESSO();
  const chaves = await chavesDeLimite(e, ip);
  await exigirSemBloqueio(ctx, chaves);

  const u = await ctx.d1.prepare('SELECT email, papel, sal, hash, sv FROM usuarios WHERE email = ?').bind(e).first();
  const calculada = await assinaturaDaSenha(ctx, u ? u.sal : SAL_FALSO, senha);
  // Conta que não existe leva o mesmo trabalho que conta que existe (não dá para descobrir quem tem cadastro pelo tempo de resposta).
  const confere = await textosIguais(calculada, u ? u.hash : `${calculada}x`);
  if (!u || !confere) {
    await registrarFalha(ctx, chaves.porEmail);
    await registrarFalha(ctx, chaves.porIp);
    throw SEM_ACESSO();
  }
  await zerarFalhas(ctx, chaves.porEmail);
  return { usuario: { email: u.email, papel: u.papel }, token: await criarSessao(ctx, u) };
}

async function primeiroAcesso(ctx, { email, senha, chave, ip }) {
  if (!ctx.senhaDeInstalacao) throw new ErroNegocio('sem_senha_de_instalacao', 'O servidor ainda não tem a senha de instalação. Siga o passo do guia sobre os segredos.', 503);
  const chaves = await chavesDeLimite('primeiro-acesso', ip);
  await exigirSemBloqueio(ctx, chaves);
  if ((await quantasPessoas(ctx)) > 0) throw new ErroNegocio('ja_configurado', 'Este app já tem uma conta. Entre com o seu e-mail e senha.', 409);
  if (typeof chave !== 'string' || !(await textosIguais(chave, ctx.senhaDeInstalacao))) {
    await registrarFalha(ctx, chaves.porEmail);
    await registrarFalha(ctx, chaves.porIp);
    throw new ErroNegocio('chave_errada', 'A senha de instalação não confere.', 403);
  }
  const e = exigirEmail(email);
  exigirSenhaBoa(senha, e);
  const sal = paraBase64Url(bytesAleatorios(16));
  const sv = novaVersao();
  const r = await ctx.d1
    .prepare("INSERT INTO usuarios (email, papel, sal, hash, sv, criado) SELECT ?, 'dono', ?, ?, ?, ? WHERE NOT EXISTS (SELECT 1 FROM usuarios)")
    .bind(e, sal, await assinaturaDaSenha(ctx, sal, senha), sv, ctx.now())
    .run();
  if (!r.meta || r.meta.changes !== 1) throw new ErroNegocio('ja_configurado', 'Este app já tem uma conta. Entre com o seu e-mail e senha.', 409);
  await zerarFalhas(ctx, chaves.porEmail);
  return { usuario: { email: e, papel: 'dono' }, token: await criarSessao(ctx, { email: e, sv }) };
}

/* ── conta própria e equipe ───────────────────────────────── */
async function trocarSenha(ctx, eu, { atual, nova, ip }) {
  const chaves = await chavesDeLimite(eu.email, ip);
  await exigirSemBloqueio(ctx, chaves);
  const u = await ctx.d1.prepare('SELECT email, sal, hash FROM usuarios WHERE email = ?').bind(eu.email).first();
  if (!u || typeof atual !== 'string' || !(await textosIguais(await assinaturaDaSenha(ctx, u.sal, atual), u.hash))) {
    await registrarFalha(ctx, chaves.porEmail);
    throw new ErroNegocio('senha_atual_errada', 'A senha atual não confere.', 403);
  }
  exigirSenhaBoa(nova, eu.email);
  const sal = paraBase64Url(bytesAleatorios(16));
  await ctx.d1.prepare('UPDATE usuarios SET sal = ?, hash = ?, sv = sv + 1 WHERE email = ?').bind(sal, await assinaturaDaSenha(ctx, sal, nova), eu.email).run();
  const novo = await ctx.d1.prepare('SELECT email, sv FROM usuarios WHERE email = ?').bind(eu.email).first();
  await zerarFalhas(ctx, chaves.porEmail);
  return { token: await criarSessao(ctx, novo) };
}

async function listarEquipe(ctx) {
  const r = await ctx.d1.prepare("SELECT email, papel, criado FROM usuarios ORDER BY papel = 'dono' DESC, criado, email").all();
  return (r.results || []).map((u) => ({ email: u.email, papel: u.papel, criado: u.criado }));
}

const PAPEIS = ['dono', 'equipe'];
const quantosDonos = async (ctx) => (await ctx.d1.prepare("SELECT COUNT(*) AS n FROM usuarios WHERE papel = 'dono'").first()).n;

/** Adiciona uma pessoa: 'equipe' (app da live) ou 'dono' (admin: tudo, inclusive fretes, ajustes e equipe). */
async function adicionarPessoa(ctx, { email, senha, papel = 'equipe' }) {
  if (!PAPEIS.includes(papel)) throw new ErroNegocio('papel_invalido', 'Escolha equipe ou admin.', 400);
  const e = exigirEmail(email);
  exigirSenhaBoa(senha, e);
  if ((await quantasPessoas(ctx)) >= MAX_PESSOAS) throw new ErroNegocio('equipe_cheia', `A equipe pode ter até ${MAX_PESSOAS} pessoas.`, 400);
  const sal = paraBase64Url(bytesAleatorios(16));
  const r = await ctx.d1
    .prepare('INSERT INTO usuarios (email, papel, sal, hash, sv, criado) VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT (email) DO NOTHING')
    .bind(e, papel, sal, await assinaturaDaSenha(ctx, sal, senha), novaVersao(), ctx.now())
    .run();
  if (!r.meta || r.meta.changes !== 1) throw new ErroNegocio('ja_existe', 'Já existe uma conta com esse e-mail.', 409);
  return { email: e, papel };
}

/** Torna admin ou volta para equipe. Sempre sobra pelo menos um admin; a pessoa precisa entrar de novo. */
async function mudarPapel(ctx, { email, papel }) {
  if (!PAPEIS.includes(papel)) throw new ErroNegocio('papel_invalido', 'Escolha equipe ou admin.', 400);
  const e = normalizarEmail(email);
  const alvo = await ctx.d1.prepare('SELECT papel FROM usuarios WHERE email = ?').bind(e).first();
  if (!alvo) throw new ErroNegocio('nao_encontrada', 'Essa conta não existe.', 404);
  if (alvo.papel === papel) return { email: e, papel };
  if (alvo.papel === 'dono' && (await quantosDonos(ctx)) <= 1) throw new ErroNegocio('ultimo_admin', 'Precisa sobrar pelo menos um admin. Torne outra pessoa admin antes.', 400);
  await ctx.d1.prepare('UPDATE usuarios SET papel = ?, sv = sv + 1 WHERE email = ?').bind(papel, e).run();
  return { email: e, papel };
}

async function removerPessoa(ctx, eu, { email }) {
  const e = normalizarEmail(email);
  if (e === eu.email) throw new ErroNegocio('nao_remover_a_si', 'Você não pode remover a própria conta.', 400);
  const alvo = await ctx.d1.prepare('SELECT papel FROM usuarios WHERE email = ?').bind(e).first();
  if (!alvo) throw new ErroNegocio('nao_encontrada', 'Essa conta não existe.', 404);
  if (alvo.papel === 'dono' && (await quantosDonos(ctx)) <= 1) throw new ErroNegocio('ultimo_admin', 'Precisa sobrar pelo menos um admin.', 400);
  await ctx.d1.prepare('DELETE FROM usuarios WHERE email = ?').bind(e).run();
  return { email: e };
}

async function redefinirSenha(ctx, { email, senha }) {
  const e = normalizarEmail(email);
  exigirSenhaBoa(senha, e);
  const sal = paraBase64Url(bytesAleatorios(16));
  const r = await ctx.d1.prepare('UPDATE usuarios SET sal = ?, hash = ?, sv = sv + 1 WHERE email = ?').bind(sal, await assinaturaDaSenha(ctx, sal, senha), e).run();
  if (!r.meta || r.meta.changes !== 1) throw new ErroNegocio('nao_encontrada', 'Essa conta não existe.', 404);
  return { email: e };
}

/** Limpeza barata, chamada pela rotina agendada: esquece bloqueios que já venceram. */
async function limparLimites(ctx) {
  await ctx.d1.prepare('DELETE FROM limites WHERE ate < ?').bind(ctx.now() - JANELA_MS).run();
}

return { COOKIE_DA_SESSAO, DURACAO_DA_SESSAO_S, normalizarEmail, estaBloqueado, registrarFalha, zerarFalhas, entrar, primeiroAcesso, usuarioDaSessao, cookieDeSessao, cookieDeSaida, trocarSenha, listarEquipe, adicionarPessoa, mudarPapel, removerPessoa, redefinirSenha, limparLimites, quantasPessoas, criarSessao, valorDoCookie };
})();

/* ────────────────────────────────────────────────────────────────────────────────────────────────────
 * perfis_js  —  o arquivo src/perfis.js (o código abaixo é o do arquivo, sem alteração)
 * ──────────────────────────────────────────────────────────────────────────────────────────────────── */
export const perfis_js = (() => {
/**
 * Perfil das clientes: e-mail, CPF e endereço (dados pessoais) — sempre CIFRADOS no banco (coleção clientes_privado).
 *
 *   clientes/<id>          ficha pública do app da live: nome, whatsapp, instagram…
 *   clientes_privado/<id>  { email, cpf, endereco: { cep, rua, numero, complemento, bairro, cidade, uf } }   (cifrado)
 *   clientes_login/<hmac>  { clienteId }   índice para achar a cliente pelo e-mail no login; a chave é um HMAC do e-mail
 *                          (com chave derivada do SEGREDO), então o e-mail não aparece em claro nem no índice.
 *
 * Importação da planilha: linhas cruas colocadas em `importacao/*` são processadas aos poucos (rotina de 30 min e ao abrir
 * a lista de clientes): cada uma vira ficha + perfil cifrado + índice, e a linha crua é APAGADA logo em seguida.
 */
const { ErroNegocio } = dados_js;
const { chaveDerivada, assinar } = cripto_js;
const U = util_js;

const EMAIL = /^[^\s@<>()[\]\\,;:"]{1,64}@[A-Za-z0-9.-]{1,180}\.[A-Za-z]{2,24}$/;
const ID = /^[A-Za-z0-9_-]{1,64}$/;
const POR_RODADA = 25;

const normalizarEmail = (v) => String(v || '').trim().toLowerCase();
const emailValido = (v) => EMAIL.test(normalizarEmail(v)) && normalizarEmail(v).length <= 120;
const normNome = (s) => String(s || '').trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ');

/**
 * Forma "canônica" do e-mail para achar a cliente: no Gmail, pontos e o "+alguma-coisa" não mudam a caixa de entrada
 * (ana.paula+loja@gmail.com e anapaula@gmail.com são a mesma conta). Nos outros provedores, só minúsculas.
 */
function emailCanonico(v) {
  const e = normalizarEmail(v);
  const i = e.lastIndexOf('@');
  if (i < 1) return e;
  let local = e.slice(0, i);
  let dominio = e.slice(i + 1);
  if (dominio === 'gmail.com' || dominio === 'googlemail.com') {
    local = local.split('+')[0].replace(/\./g, '');
    dominio = 'gmail.com';
  }
  return `${local}@${dominio}`;
}

async function chaveDe(ctx, texto) {
  const k = await chaveDerivada(ctx.segredo, 'indice-email-cliente');
  return (await assinar(k, texto)).slice(0, 43);
}

/** Chave do índice de login para um e-mail (HMAC com chave só para isso, sobre a forma canônica do e-mail). */
async function chaveDoEmail(ctx, email) {
  return chaveDe(ctx, emailCanonico(email));
}

/** Chave da versão anterior (sem a forma canônica do Gmail): só para achar índices gravados antes da mudança. */
async function chaveAntiga(ctx, email) {
  return chaveDe(ctx, normalizarEmail(email));
}

/** Limpa e confere o perfil. Campos vazios ficam vazios; campos errados viram erro em português. */
function limparPerfil(d, { exigirTudo = false } = {}) {
  const e = d && typeof d === 'object' ? d : {};
  const end = e.endereco && typeof e.endereco === 'object' ? e.endereco : {};
  const email = normalizarEmail(e.email);
  if (email && !emailValido(email)) throw new ErroNegocio('email_invalido', 'E-mail inválido.');
  const cpf = U.digitos(e.cpf);
  if (cpf && !U.cpfValido(cpf)) throw new ErroNegocio('cpf_invalido', 'CPF inválido. Confira os números.');
  const cep = U.digitos(end.cep);
  if (cep && cep.length !== 8) throw new ErroNegocio('cep_invalido', 'CEP inválido (8 números).');
  const uf = String(end.uf || '').trim().toUpperCase();
  if (uf && !/^[A-Z]{2}$/.test(uf)) throw new ErroNegocio('uf_invalida', 'Estado (UF) inválido.');
  const perfil = {
    email,
    cpf,
    endereco: {
      cep,
      rua: U.texto(end.rua, 120),
      numero: U.texto(end.numero, 20),
      complemento: U.texto(end.complemento, 80),
      bairro: U.texto(end.bairro, 80),
      cidade: U.texto(end.cidade, 80),
      uf,
    },
  };
  if (exigirTudo) {
    const falta = [];
    if (!perfil.cpf) falta.push('CPF');
    if (!perfil.endereco.cep) falta.push('CEP');
    if (!perfil.endereco.rua) falta.push('rua');
    if (!perfil.endereco.numero) falta.push('número');
    if (!perfil.endereco.cidade || !perfil.endereco.uf) falta.push('cidade/UF');
    if (falta.length) throw new ErroNegocio('perfil_incompleto', `Falta preencher: ${falta.join(', ')}.`);
  }
  return perfil;
}

async function lerPerfil(ctx, clienteId) {
  if (!ID.test(String(clienteId))) throw new ErroNegocio('parametro_invalido', 'Cliente inválida.');
  const s = await ctx.db.doc(`clientes_privado/${clienteId}`).get();
  return limparPerfil(s.exists ? s.data() : {});
}

/**
 * Grava o perfil e mantém o índice de login em dia (tira o e-mail antigo, põe o novo).
 * Recusa um e-mail que já pertence a outra cliente.
 */
async function salvarPerfil(ctx, clienteId, dados, { exigirTudo = false } = {}) {
  if (!ID.test(String(clienteId))) throw new ErroNegocio('parametro_invalido', 'Cliente inválida.');
  const novo = limparPerfil(dados, { exigirTudo });
  const ficha = await ctx.db.doc(`clientes/${clienteId}`).get();
  if (!ficha.exists) throw new ErroNegocio('nao_existe', 'Cliente não encontrada.', 404);
  const atual = await lerPerfil(ctx, clienteId);
  const chaveNova = novo.email ? await chaveDoEmail(ctx, novo.email) : null;
  // Chaves que deixam de valer: as do e-mail antigo (forma nova e da versão anterior) e a da versão anterior do e-mail atual.
  const velhas = new Set();
  if (atual.email) {
    velhas.add(await chaveDoEmail(ctx, atual.email));
    velhas.add(await chaveAntiga(ctx, atual.email));
  }
  if (chaveNova) velhas.delete(chaveNova);
  await ctx.db.runTransaction(async (tx) => {
    // primeiro todas as leituras, depois as gravações (regra das transações do banco)
    const nova = chaveNova ? await tx.get(ctx.db.doc(`clientes_login/${chaveNova}`)) : null;
    const antigas = [];
    for (const k of velhas) antigas.push([k, await tx.get(ctx.db.doc(`clientes_login/${k}`))]);
    if (nova && nova.exists && nova.data().clienteId !== clienteId) throw new ErroNegocio('email_em_uso', 'Esse e-mail já está no cadastro de outra cliente.');
    if (chaveNova) tx.set(ctx.db.doc(`clientes_login/${chaveNova}`), { clienteId });
    for (const [k, s] of antigas) if (s.exists && s.data().clienteId === clienteId) tx.delete(ctx.db.doc(`clientes_login/${k}`));
    tx.set(ctx.db.doc(`clientes_privado/${clienteId}`), novo);
  });
  return novo;
}

/**
 * Apaga a cliente de vez (só quem não tem compras nem frete em andamento): a ficha, os dados de entrega, o e-mail de
 * entrada e a senha da área da cliente.
 */
async function apagarCliente(ctx, clienteId) {
  const ficha = await ctx.db.doc(`clientes/${clienteId}`).get();
  if (!ficha.exists) throw new ErroNegocio('nao_encontrada', 'Essa cliente já não existe.', 404);
  const vendas = await ctx.db.collection('vendas').where('clienteId', '==', clienteId).limit(1).get();
  if (vendas.docs.length) {
    throw new ErroNegocio('tem_compras', 'Ela tem compras lançadas: não dá para apagar sem perder o histórico. Se é um cadastro repetido, use “Essa cliente está duplicada” para juntar.', 409);
  }
  const fretes = await ctx.db.collection('fretes').where('clienteId', '==', clienteId).get();
  if (fretes.docs.some((d) => ['criado', 'aguardando_pagamento', 'pago', 'etiqueta', 'postado'].includes(d.data().status))) {
    throw new ErroNegocio('tem_frete', 'Ela tem um frete em andamento. Termine ou cancele o frete antes de apagar.', 409);
  }
  const atual = await lerPerfil(ctx, clienteId);
  const chaves = atual.email ? [await chaveDoEmail(ctx, atual.email), await chaveAntiga(ctx, atual.email)] : [];
  for (const k of chaves) {
    const s = await ctx.db.doc(`clientes_login/${k}`).get();
    if (s.exists && s.data().clienteId === clienteId) await ctx.db.doc(`clientes_login/${k}`).delete();
  }
  await ctx.db.doc(`clientes_senha/${clienteId}`).delete();
  await ctx.db.doc(`clientes_privado/${clienteId}`).delete();
  await ctx.db.doc(`clientes/${clienteId}`).delete();
  return { ok: true };
}

/**
 * Junta dois cadastros da mesma pessoa: tudo de `deId` passa para `paraId` e `deId` deixa de existir.
 *  - compras (e as filas de espera), fretes;
 *  - dados de entrega: o que estiver vazio em `para` é preenchido com o de `de`;
 *  - WhatsApp e Instagram: ficam os de `para`, ou os de `de` se `para` não tiver;
 *  - entrada na área da cliente: os e-mails de `de` passam a abrir `para`; a senha de `para` fica (ou a de `de`, se só ela tinha).
 */
async function juntarClientes(ctx, deId, paraId) {
  if (deId === paraId) throw new ErroNegocio('mesma_cliente', 'Escolha outra cliente para juntar.');
  const [fde, fpara] = await Promise.all([ctx.db.doc(`clientes/${deId}`).get(), ctx.db.doc(`clientes/${paraId}`).get()]);
  if (!fde.exists || !fpara.exists) throw new ErroNegocio('nao_encontrada', 'Uma das clientes já não existe. Atualize a lista.', 404);
  const de = fde.data();
  const para = fpara.data();

  // compras e filas
  const vendas = await ctx.db.collection('vendas').get();
  let movidas = 0;
  for (const d of vendas.docs) {
    const v = d.data() || {};
    const naFila = Array.isArray(v.fila) && v.fila.some((f) => f && f.clienteId === deId);
    if (v.clienteId !== deId && !naFila) continue;
    const fila = [];
    for (const f of Array.isArray(v.fila) ? v.fila : []) {
      const id = f.clienteId === deId ? paraId : f.clienteId;
      if (!fila.some((x) => x.clienteId === id)) fila.push({ nome: id === paraId ? para.nome : f.nome, clienteId: id });
    }
    await ctx.db.doc(`vendas/${d.id}`).set({ clienteId: v.clienteId === deId ? paraId : v.clienteId, fila }, { merge: true });
    movidas += 1;
  }
  // fretes
  const fretes = await ctx.db.collection('fretes').where('clienteId', '==', deId).get();
  for (const d of fretes.docs) await ctx.db.doc(`fretes/${d.id}`).set({ clienteId: paraId, clienteNome: para.nome }, { merge: true });

  // dados de entrega: preenche o que falta
  const [pde, ppara] = await Promise.all([lerPerfil(ctx, deId), lerPerfil(ctx, paraId)]);
  const endPara = Object.values(ppara.endereco).some(Boolean) ? ppara.endereco : pde.endereco;
  const juntos = { email: ppara.email || pde.email, cpf: ppara.cpf || pde.cpf, endereco: endPara };
  // tira o índice de e-mail de `de` antes de gravar em `para` (senão o e-mail "já é de outra cliente")
  if (pde.email) {
    for (const k of [await chaveDoEmail(ctx, pde.email), await chaveAntiga(ctx, pde.email)]) {
      const s = await ctx.db.doc(`clientes_login/${k}`).get();
      if (s.exists && s.data().clienteId === deId) await ctx.db.doc(`clientes_login/${k}`).delete();
    }
  }
  await salvarPerfil(ctx, paraId, juntos);
  // o outro e-mail (de `de`, quando `para` já tinha o dela) também abre `para`
  if (pde.email && ppara.email && emailCanonico(pde.email) !== emailCanonico(ppara.email)) {
    const k = await chaveDoEmail(ctx, pde.email);
    const s = await ctx.db.doc(`clientes_login/${k}`).get();
    if (!s.exists) await ctx.db.doc(`clientes_login/${k}`).set({ clienteId: paraId });
  }
  // senha
  const [sde, spara] = await Promise.all([ctx.db.doc(`clientes_senha/${deId}`).get(), ctx.db.doc(`clientes_senha/${paraId}`).get()]);
  if (sde.exists && !spara.exists) await ctx.db.doc(`clientes_senha/${paraId}`).set(sde.data());

  // ficha
  await ctx.db.doc(`clientes/${paraId}`).set(
    { whatsapp: para.whatsapp || de.whatsapp || '', instagram: para.instagram || de.instagram || '', preExistente: !!(para.preExistente || de.preExistente) },
    { merge: true },
  );
  if (sde.exists) await ctx.db.doc(`clientes_senha/${deId}`).delete();
  await ctx.db.doc(`clientes_privado/${deId}`).delete();
  await ctx.db.doc(`clientes/${deId}`).delete();
  return { ok: true, vendas: movidas, fretes: fretes.docs.length };
}

/** Possíveis cadastros repetidos: mesmo nome, mesmo WhatsApp (8 últimos números) ou mesmo Instagram. */
async function possiveisDuplicadas(ctx) {
  const todas = (await ctx.db.collection('clientes').get()).docs.map((d) => ({ id: d.id, ...d.data() }));
  const nomeN = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
  const chaves = (c) => [
    nomeN(c.nome) && `n:${nomeN(c.nome)}`,
    U.digitos(c.whatsapp).length >= 8 && `w:${U.digitos(c.whatsapp).slice(-8)}`,
    c.instagram && `i:${String(c.instagram).replace(/^@/, '').toLowerCase()}`,
  ].filter(Boolean);
  const grupos = new Map();
  for (const c of todas) for (const k of chaves(c)) grupos.set(k, [...(grupos.get(k) || []), c]);
  const pares = new Map();
  for (const [k, lista] of grupos) {
    if (lista.length < 2) continue;
    for (let i = 0; i < lista.length; i += 1) {
      for (let j = i + 1; j < lista.length; j += 1) {
        const [a, b] = [lista[i], lista[j]].sort((x, y) => x.id.localeCompare(y.id));
        const id = `${a.id}|${b.id}`;
        const p = pares.get(id) || { a: { id: a.id, nome: a.nome, whatsapp: a.whatsapp || '', instagram: a.instagram || '' }, b: { id: b.id, nome: b.nome, whatsapp: b.whatsapp || '', instagram: b.instagram || '' }, motivos: [] };
        p.motivos.push(k[0] === 'n' ? 'mesmo nome' : k[0] === 'w' ? 'mesmo WhatsApp' : 'mesmo Instagram');
        pares.set(id, p);
      }
    }
  }
  return [...pares.values()].slice(0, 50);
}

/**
 * Cliente dona deste e-mail: { clienteId, chave } (a chave do índice, que a sessão guarda) ou null.
 * Procura pela forma canônica e, se não achar, pela chave da versão anterior.
 */
async function acharLogin(ctx, email) {
  if (!emailValido(email)) return null;
  for (const chave of [await chaveDoEmail(ctx, email), await chaveAntiga(ctx, email)]) {
    const s = await ctx.db.doc(`clientes_login/${chave}`).get();
    if (s.exists && s.data().clienteId) return { clienteId: s.data().clienteId, chave };
  }
  return null;
}

/** Id da cliente dona deste e-mail (ou null). */
async function clientePorEmail(ctx, email) {
  const r = await acharLogin(ctx, email);
  return r ? r.clienteId : null;
}

/* ───────────────────────────── importação da planilha ───────────────────────────── */

/** Uma linha da planilha (nome;instagram;cpf;telefone;email;cep;rua;numero;complemento;bairro;cidade;estado) já limpa. */
function linhaDaPlanilha(l) {
  const nome = U.texto(l.nome, 80);
  if (!nome) return null;
  const tentar = (fn) => {
    try {
      return fn();
    } catch {
      return null;
    }
  };
  const cpf = U.cpfValido(l.cpf) ? U.digitos(l.cpf) : '';
  const email = emailValido(l.email) ? normalizarEmail(l.email) : '';
  const perfil =
    tentar(() => limparPerfil({ email, cpf, endereco: { cep: l.cep, rua: l.rua, numero: l.numero, complemento: l.complemento, bairro: l.bairro, cidade: l.cidade, uf: l.estado } })) ||
    limparPerfil({ email, cpf });
  return {
    nome,
    instagram: U.texto(String(l.instagram || '').replace(/^@/, ''), 40),
    whatsapp: U.digitos(l.telefone).slice(0, 15),
    perfil,
  };
}

/**
 * Processa até POR_RODADA linhas cruas de `importacao/*`: acha a cliente pelo nome (ou cria), grava o perfil cifrado e o
 * índice de login e APAGA a linha crua. Devolve quantas entraram e quantas ainda faltam.
 */
async function processarImportacao(ctx) {
  const pend = await ctx.db.collection('importacao').limit(POR_RODADA).get();
  if (!pend.docs.length) return { importadas: 0, atualizadas: 0, restantes: 0, avisos: [] };
  const todas = await ctx.db.collection('clientes').get();
  const porNome = new Map(todas.docs.map((d) => [normNome(d.data().nome), d.id]));
  const hoje = new Date(ctx.now() - 3 * 3600e3).toISOString().slice(0, 10); // dia em Brasília
  const r = { importadas: 0, atualizadas: 0, avisos: [] };

  for (const d of pend.docs) {
    const l = linhaDaPlanilha(d.data());
    if (!l) {
      await ctx.db.doc(`importacao/${d.id}`).delete();
      continue;
    }
    let id = porNome.get(normNome(l.nome));
    if (id) {
      const ficha = (await ctx.db.doc(`clientes/${id}`).get()).data() || {};
      const extra = {};
      if (!ficha.whatsapp && l.whatsapp) extra.whatsapp = l.whatsapp;
      if (!ficha.instagram && l.instagram) extra.instagram = l.instagram;
      if (Object.keys(extra).length) await ctx.db.doc(`clientes/${id}`).set(extra, { merge: true });
      r.atualizadas += 1;
    } else {
      id = ctx.db.collection('clientes').doc().id;
      await ctx.db.doc(`clientes/${id}`).set({ nome: l.nome, whatsapp: l.whatsapp, instagram: l.instagram, preExistente: true, criadaEm: hoje });
      porNome.set(normNome(l.nome), id);
      r.importadas += 1;
    }
    try {
      await salvarPerfil(ctx, id, l.perfil);
    } catch (e) {
      // e-mail repetido em duas linhas: a segunda entra sem e-mail (e a dona fica sabendo)
      if (e instanceof ErroNegocio && e.codigo === 'email_em_uso') {
        await salvarPerfil(ctx, id, { ...l.perfil, email: '' });
        r.avisos.push(`${l.nome}: e-mail repetido, entrou sem e-mail`);
      } else throw e;
    }
    await ctx.db.doc(`importacao/${d.id}`).delete();
  }
  const resto = await ctx.db.collection('importacao').limit(1).get();
  return { ...r, restantes: resto.docs.length ? 1 : 0 };
}

return { normalizarEmail, emailValido, emailCanonico, chaveDoEmail, limparPerfil, lerPerfil, salvarPerfil, apagarCliente, juntarClientes, possiveisDuplicadas, acharLogin, clientePorEmail, linhaDaPlanilha, processarImportacao };
})();

/* ────────────────────────────────────────────────────────────────────────────────────────────────────
 * login_cliente_js  —  o arquivo src/login-cliente.js (o código abaixo é o do arquivo, sem alteração)
 * ──────────────────────────────────────────────────────────────────────────────────────────────────── */
export const login_cliente_js = (() => {
/**
 * Login das clientes na "Minha central": código de 6 números por e-mail, ou a conta do Google.
 *
 * Quem pode entrar:
 *  - quem já é cliente da loja (veio da planilha ou foi cadastrada na live): no "primeiro acesso" confirma com o CPF que
 *    passou para a loja e cria a senha; depois entra com e-mail, WhatsApp ou Instagram + senha;
 *  - qualquer pessoa pode criar a conta (nome, e-mail, WhatsApp, senha): vira uma cliente nova no app da live;
 *  - e quem preferir: conta do Google (e-mail confirmado pelo Google) ou código por e-mail.
 * Senhas nunca são guardadas: só uma assinatura HMAC com chave do SEGREDO e sal de cada conta (clientes_senha, cifrada).
 *
 *  - Código por e-mail: 6 números sorteados, válidos por 10 minutos e por 5 tentativas. O banco guarda só uma assinatura
 *    HMAC do código (com chave do SEGREDO). Pedir código responde sempre a mesma coisa, exista o e-mail ou não (ninguém
 *    descobre quem é cliente da loja), e tem limite por e-mail e por endereço de internet.
 *  - Google: o fluxo "código de autorização" com PKCE, state e nonce, feito pelo SERVIDOR. A página não carrega nenhum
 *    script do Google. O servidor troca o código direto com o Google (por https, com a chave secreta) e confere no token:
 *    emissor, destinatário (o nosso ID), validade, nonce e e-mail verificado.
 *  - Sessão da cliente: cookie próprio (dpe_cliente), assinado com chave do SEGREDO, HttpOnly, Secure, SameSite=Strict,
 *    válido por 30 dias. Se a loja trocar o e-mail da cliente, as sessões antigas dela param de valer na hora.
 */
const { assinar, assinaturaConfere, bytesAleatorios, chaveDerivada, paraBase64Url, deBase64UrlEstrito, sha256Hex, textosIguais } = cripto_js;
const { ErroNegocio, lerCredenciais, lerConfig } = dados_js;
const { requisitar } = http_js;
const { estaBloqueado, registrarFalha, valorDoCookie } = acesso_js;
const Perfis = perfis_js;
const U = util_js;

const COOKIE_DA_CLIENTE = 'dpe_cliente';
const COOKIE_DO_GOOGLE = 'dpe_google';
const DURACAO_CLIENTE_S = 30 * 24 * 3600;
const DURACAO_GOOGLE_S = 10 * 60;
const VALIDADE_CODIGO_MS = 10 * 60 * 1000;
const TENTATIVAS_POR_CODIGO = 5;
const CODIGOS_POR_EMAIL = 4; // a cada 15 minutos
const CODIGOS_POR_IP = 15;
const ERROS_POR_IP = 30;

const GOOGLE_AUTORIZAR = 'https://accounts.google.com/o/oauth2/v2/auth';
const GOOGLE_TOKEN = 'https://oauth2.googleapis.com/token';
const EMISSORES_DO_GOOGLE = ['https://accounts.google.com', 'accounts.google.com'];
const PAGINA = '/minha-central';

const RESPOSTA_DO_CODIGO = { enviado: true, mensagem: 'Se esse e-mail estiver no cadastro da loja, o código chega em até 1 minuto. Confira também o spam.' };
const muitasTentativas = () => new ErroNegocio('muitas_tentativas', 'Muitas tentativas seguidas. Espere uns 15 minutos e tente de novo.', 429);
const codigoErrado = (extra) => new ErroNegocio('codigo_errado', 'Código errado ou vencido. Confira o último e-mail ou peça outro código.', 401, extra);

const ipDe = (ip) => String(ip || 'sem-ip').slice(0, 64);
const cookie = (nome, valor, maxAgeS, sameSite = 'Strict', caminho = '/') => ({ nome, valor, maxAge: maxAgeS, sameSite, caminho });

/* ── sessão da cliente ───────────────────────────────────────────────────────────────────────────────────────────── */

async function criarSessaoCliente(ctx, { clienteId, chave }) {
  const corpo = paraBase64Url(new TextEncoder().encode(JSON.stringify({ c: clienteId, k: chave, x: Math.floor(ctx.now() / 1000) + DURACAO_CLIENTE_S })));
  const sessao = `c1.${corpo}`;
  return `${sessao}.${await assinar(await chaveDerivada(ctx.segredo, 'sessao-cliente-v1'), sessao)}`;
}

/** Cookies que abrem a sessão da cliente (e apagam o do Google, se houver). */
async function cookiesDeEntrada(ctx, login) {
  return [cookie(COOKIE_DA_CLIENTE, await criarSessaoCliente(ctx, login), DURACAO_CLIENTE_S), cookie(COOKIE_DO_GOOGLE, '', 0, 'Lax', '/api/cliente/google')];
}

/**
 * A cliente deste pedido ({ clienteId, chave, expira }) ou null. Confere assinatura e validade e se o e-mail da sessão
 * ainda é o e-mail dela no cadastro (a loja trocou o e-mail? a sessão antiga cai).
 */
async function clienteDaSessao(ctx, cabecalhoCookie) {
  const m = /^(c1\.[A-Za-z0-9_-]{10,600})\.([A-Za-z0-9_-]{40,50})$/.exec(valorDoCookie(cabecalhoCookie, COOKIE_DA_CLIENTE));
  if (!m) return null;
  if (!(await assinaturaConfere(await chaveDerivada(ctx.segredo, 'sessao-cliente-v1'), m[1], m[2]))) return null;
  let p;
  try {
    p = JSON.parse(new TextDecoder().decode(deBase64UrlEstrito(m[1].slice(3))));
  } catch {
    return null;
  }
  if (!p || typeof p.c !== 'string' || typeof p.k !== 'string' || !/^[A-Za-z0-9_-]{20,64}$/.test(p.k) || !Number.isFinite(p.x) || p.x * 1000 < ctx.now()) return null;
  if (p.k.startsWith('s_')) {
    // sessão aberta com senha: vale enquanto a senha não mudar (trocar ou zerar a senha derruba as sessões)
    const s = await ctx.db.doc(`clientes_senha/${p.c}`).get();
    if (!s.exists || !s.data().sv || `s_${s.data().sv}` !== p.k) return null;
    return { clienteId: p.c, chave: p.k, expira: p.x };
  }
  const indice = await ctx.db.doc(`clientes_login/${p.k}`).get();
  if (!indice.exists || indice.data().clienteId !== p.c) return null;
  return { clienteId: p.c, chave: p.k, expira: p.x };
}

/* ── código por e-mail ───────────────────────────────────────────────────────────────────────────────────────────── */

/** 6 números sorteados sem viés (descarta o pedaço do sorteio que deixaria alguns números mais prováveis). */
function sortearCodigo() {
  for (;;) {
    const b = bytesAleatorios(4);
    const n = ((b[0] << 24) >>> 0) + (b[1] << 16) + (b[2] << 8) + b[3];
    if (n < 4_294_000_000) return String(n % 1_000_000).padStart(6, '0');
  }
}

async function assinaturaDoCodigo(ctx, chave, codigo) {
  return assinar(await chaveDerivada(ctx.segredo, 'codigo-cliente-v1'), `${chave}:${codigo}`);
}

const escaparHtml = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

function emailDoCodigo({ primeiroNome, codigo }) {
  const ola = primeiroNome ? `Oi, ${primeiroNome}!` : 'Oi!';
  const texto = `${ola}\n\nSeu código para entrar na Minha central da Delas pra Elas é: ${codigo}\n\nEle vale por 10 minutos. Se não foi você que pediu, é só ignorar este e-mail.\n`;
  const html =
    '<div style="font-family:Arial,Helvetica,sans-serif;color:#2B1C28;max-width:440px;margin:0 auto;padding:24px">' +
    `<p style="font-size:16px;margin:0 0 14px">${escaparHtml(ola)}</p>` +
    '<p style="font-size:15px;margin:0 0 18px">Seu código para entrar na <b>Minha central</b> da Delas pra Elas:</p>' +
    `<p style="font-size:34px;letter-spacing:8px;font-weight:bold;color:#BE1450;margin:0 0 18px">${codigo}</p>` +
    '<p style="font-size:13px;color:#7A6874;margin:0">Ele vale por 10 minutos. Se não foi você que pediu, é só ignorar este e-mail.</p></div>';
  return { assunto: `${codigo} é o seu código da Delas pra Elas`, texto, html };
}

/** Métodos de entrada ligados agora (a página mostra só os botões que funcionam). */
async function metodos(ctx) {
  const cred = await lerCredenciais(ctx);
  const cfg = await lerConfig(ctx);
  return { google: !!(cred.google.clientId && cred.google.clientSecret), email: !!(cred.resend.apiKey && cfg.central.emailDe), senha: true };
}

async function pedirCodigo(ctx, { email, ip }) {
  const e = Perfis.normalizarEmail(email);
  if (!Perfis.emailValido(e)) throw new ErroNegocio('email_invalido', 'Esse e-mail não parece válido. Confira e tente de novo.');
  const cred = await lerCredenciais(ctx);
  const cfg = await lerConfig(ctx);
  if (!cred.resend.apiKey || !cfg.central.emailDe) throw new ErroNegocio('email_desligado', 'A entrada por e-mail ainda não foi ligada pela loja.', 503);

  const porEmail = `cod:e:${(await sha256Hex(Perfis.emailCanonico(e))).slice(0, 32)}`;
  const porIp = `cod:i:${ipDe(ip)}`;
  if ((await estaBloqueado(ctx, porEmail, CODIGOS_POR_EMAIL)) || (await estaBloqueado(ctx, porIp, CODIGOS_POR_IP))) throw muitasTentativas();
  await registrarFalha(ctx, porEmail); // aqui "falha" é só a contagem de códigos pedidos
  await registrarFalha(ctx, porIp);

  const login = await Perfis.acharLogin(ctx, e);
  if (!login) return RESPOSTA_DO_CODIGO;

  const codigo = sortearCodigo();
  await ctx.db.doc(`codigos_cliente/${login.chave}`).set({
    h: await assinaturaDoCodigo(ctx, login.chave, codigo),
    clienteId: login.clienteId,
    expira: ctx.now() + VALIDADE_CODIGO_MS,
    tentativas: 0,
  });
  const ficha = await ctx.db.doc(`clientes/${login.clienteId}`).get();
  const primeiroNome = ficha.exists ? U.texto(ficha.data().nome, 80).split(' ')[0] : '';
  const msg = emailDoCodigo({ primeiroNome, codigo });
  const base = (ctx.urls && ctx.urls.resend) || 'https://api.resend.com';
  const r = await requisitar(ctx, 'resend', 'POST', `${base}/emails`, {
    headers: { Authorization: `Bearer ${cred.resend.apiKey}` },
    json: { from: cfg.central.emailDe, to: [e], subject: msg.assunto, text: msg.texto, html: msg.html },
    timeoutMs: 10000,
  });
  if (!r.ok) {
    ctx.log.error('Não foi possível enviar o e-mail do código', { status: r.status, motivo: r.erro });
    throw new ErroNegocio('email_falhou', 'Não conseguimos mandar o e-mail agora. Tente de novo em alguns minutos ou fale com a loja.', 502);
  }
  return RESPOSTA_DO_CODIGO;
}

async function entrarComCodigo(ctx, { email, codigo, ip }) {
  const porIp = `cerr:i:${ipDe(ip)}`;
  if (await estaBloqueado(ctx, porIp, ERROS_POR_IP)) throw muitasTentativas();
  const e = Perfis.normalizarEmail(email);
  const c = typeof codigo === 'string' ? codigo.replace(/\D/g, '') : '';
  const login = Perfis.emailValido(e) && c.length === 6 ? await Perfis.acharLogin(ctx, e) : null;
  if (!login) {
    await registrarFalha(ctx, porIp);
    throw codigoErrado();
  }
  const ref = ctx.db.doc(`codigos_cliente/${login.chave}`);
  const calculado = await assinaturaDoCodigo(ctx, login.chave, c);
  const r = await ctx.db.runTransaction(async (tx) => {
    const s = await tx.get(ref);
    if (!s.exists) return { ok: false };
    const d = s.data();
    if (!(d.expira > ctx.now())) {
      tx.delete(ref);
      return { ok: false };
    }
    if (d.clienteId === login.clienteId && (await textosIguais(calculado, String(d.h || '')))) {
      tx.delete(ref); // cada código vale uma vez só
      return { ok: true };
    }
    const n = (Number(d.tentativas) || 0) + 1;
    if (n >= TENTATIVAS_POR_CODIGO) tx.delete(ref);
    else tx.update(ref, { tentativas: n });
    return { ok: false, restantes: TENTATIVAS_POR_CODIGO - n };
  });
  if (!r.ok) {
    await registrarFalha(ctx, porIp);
    throw codigoErrado(r.restantes > 0 ? { restantes: r.restantes } : undefined);
  }
  return { http: 200, corpo: { ok: true }, cookies: await cookiesDeEntrada(ctx, login) };
}

/* ── Google ──────────────────────────────────────────────────────────────────────────────────────────────────────── */

const voltarPara = (erro) => ({ http: 302, redirecionar: erro ? `${PAGINA}?erro=${erro}` : PAGINA, cookies: [cookie(COOKIE_DO_GOOGLE, '', 0, 'Lax', '/api/cliente/google')] });

async function desafioPkce(verificador) {
  return paraBase64Url(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verificador))));
}

/** Endereço que o Google chama de volta. Precisa estar cadastrado, igualzinho, no painel do Google. */
const retornoDoGoogle = (origem) => `${origem}/api/cliente/google/retorno`;

/** Passo 1: manda a cliente para a tela do Google, guardando (num cookie assinado e curto) o que confere a volta. */
async function iniciarGoogle(ctx, { origem }) {
  const cred = await lerCredenciais(ctx);
  if (!cred.google.clientId || !cred.google.clientSecret) return voltarPara('google_desligado');
  const state = paraBase64Url(bytesAleatorios(24));
  const nonce = paraBase64Url(bytesAleatorios(24));
  const verificador = paraBase64Url(bytesAleatorios(48));
  const conteudo = `g1.${state}.${nonce}.${verificador}.${Math.floor(ctx.now() / 1000) + DURACAO_GOOGLE_S}`;
  const valor = `${conteudo}.${await assinar(await chaveDerivada(ctx.segredo, 'google-estado-v1'), conteudo)}`;
  const url = new URL(GOOGLE_AUTORIZAR);
  url.search = new URLSearchParams({
    client_id: cred.google.clientId,
    redirect_uri: retornoDoGoogle(origem),
    response_type: 'code',
    scope: 'openid email profile',
    state,
    nonce,
    code_challenge: await desafioPkce(verificador),
    code_challenge_method: 'S256',
    prompt: 'select_account',
  }).toString();
  // SameSite=Lax: a volta do Google é uma navegação vinda de outro site, e o cookie precisa ir junto (só nela).
  return { http: 302, redirecionar: url.href, cookies: [cookie(COOKIE_DO_GOOGLE, valor, DURACAO_GOOGLE_S, 'Lax', '/api/cliente/google')] };
}

/** Lê o conteúdo (payload) do id_token. A assinatura não precisa ser conferida: ele veio direto do Google, por https. */
function lerIdToken(t) {
  const partes = typeof t === 'string' ? t.split('.') : [];
  if (partes.length !== 3) return null;
  try {
    return JSON.parse(new TextDecoder().decode(deBase64UrlEstrito(partes[1])));
  } catch {
    return null;
  }
}

/** Passo 2: o Google devolve a cliente com um código; trocamos pelo e-mail dela e abrimos a sessão. */
async function voltarDoGoogle(ctx, { consulta, cabecalhoCookie, origem, ip }) {
  if (consulta.error) return voltarPara('google_cancelado');
  const m = /^(g1\.([A-Za-z0-9_-]{32})\.([A-Za-z0-9_-]{32})\.([A-Za-z0-9_-]{64})\.(\d{10}))\.([A-Za-z0-9_-]{40,50})$/.exec(valorDoCookie(cabecalhoCookie, COOKIE_DO_GOOGLE));
  if (!m || !(await assinaturaConfere(await chaveDerivada(ctx.segredo, 'google-estado-v1'), m[1], m[6]))) return voltarPara('google_expirou');
  const [, , state, nonce, verificador, ate] = m;
  if (Number(ate) * 1000 < ctx.now()) return voltarPara('google_expirou');
  if (typeof consulta.state !== 'string' || !(await textosIguais(consulta.state, state))) return voltarPara('google_expirou');
  if (typeof consulta.code !== 'string' || consulta.code.length < 10 || consulta.code.length > 2048) return voltarPara('google_falhou');

  const porIp = `cerr:i:${ipDe(ip)}`;
  if (await estaBloqueado(ctx, porIp, ERROS_POR_IP)) return voltarPara('muitas_tentativas');

  const cred = await lerCredenciais(ctx);
  if (!cred.google.clientId || !cred.google.clientSecret) return voltarPara('google_desligado');
  const r = await requisitar(ctx, 'google', 'POST', (ctx.urls && ctx.urls.googleToken) || GOOGLE_TOKEN, {
    form: {
      code: consulta.code,
      client_id: cred.google.clientId,
      client_secret: cred.google.clientSecret,
      redirect_uri: retornoDoGoogle(origem),
      grant_type: 'authorization_code',
      code_verifier: verificador,
    },
    timeoutMs: 10000,
  });
  const p = r.ok && r.body ? lerIdToken(r.body.id_token) : null;
  const aud = p && (Array.isArray(p.aud) ? p.aud : [p.aud]);
  const valido =
    p &&
    EMISSORES_DO_GOOGLE.includes(p.iss) &&
    aud.includes(cred.google.clientId) &&
    Number.isFinite(p.exp) &&
    p.exp * 1000 > ctx.now() &&
    typeof p.nonce === 'string' &&
    (await textosIguais(p.nonce, nonce)) &&
    (p.email_verified === true || p.email_verified === 'true') &&
    typeof p.email === 'string';
  if (!valido) {
    await registrarFalha(ctx, porIp);
    if (!r.ok) ctx.log.warn('Google recusou a troca do código de login', { status: r.status, motivo: r.erro });
    return voltarPara('google_falhou');
  }
  let login = await Perfis.acharLogin(ctx, p.email);
  if (!login) {
    // e-mail confirmado pelo Google e sem cadastro: a conta nasce agora (qualquer pessoa pode ter a sua área)
    const nome = typeof p.name === 'string' && p.name.trim() ? p.name : p.email.split('@')[0];
    await criarCliente(ctx, { nome, email: p.email, whatsapp: '' });
    login = await Perfis.acharLogin(ctx, p.email);
    if (!login) return voltarPara('google_falhou');
  }
  return { http: 302, redirecionar: PAGINA, cookies: await cookiesDeEntrada(ctx, login) };
}

/* ── login com senha (e-mail, WhatsApp ou Instagram + senha) ─────────────────────────────────────────────────────── */

const SENHA_MIN = 8;
const SAL_FALSO = 'sal-falso-para-tempo-igual-000000';
const ERROS_POR_CONTA = 6;
const loginErrado = () => new ErroNegocio('login_invalido', 'Usuário ou senha não confere.', 401);

function exigirSenhaBoa(senha) {
  if (typeof senha !== 'string' || senha.length < SENHA_MIN) throw new ErroNegocio('senha_curta', `A senha precisa ter pelo menos ${SENHA_MIN} caracteres.`);
  if (senha.length > 200) throw new ErroNegocio('senha_longa', 'A senha é grande demais.');
  if (/^\d+$/.test(senha) && U.digitos(senha).length === 11) throw new ErroNegocio('senha_fraca', 'Não use o CPF como senha: escolha outra.');
}

async function assinaturaDaSenha(ctx, sal, senha) {
  return assinar(await chaveDerivada(ctx.segredo, 'senha-cliente-v1'), `${sal}\u0000${senha}`);
}

const telefoneLimpo = (v) => {
  let d = U.digitos(v);
  if (d.length >= 12 && d.startsWith('55')) d = d.slice(2);
  return d.length >= 10 && d.length <= 11 ? d : '';
};

/**
 * Acha a cliente por e-mail, WhatsApp (com DDD) ou Instagram. Devolve { clienteId } ou null.
 * Se o WhatsApp ou o Instagram for de mais de uma cliente, não escolhe: pede o e-mail (`ambiguo`).
 */
async function acharPorIdentificador(ctx, bruto) {
  const id = String(bruto || '').trim().slice(0, 120);
  if (!id) return null;
  if (id.includes('@') && !id.startsWith('@')) {
    const l = await Perfis.acharLogin(ctx, id);
    return l ? { clienteId: l.clienteId } : null;
  }
  const tel = telefoneLimpo(id);
  let docs = [];
  if (tel && /^[\d\s()+.-]+$/.test(id)) {
    for (const forma of [tel, `55${tel}`]) docs.push(...(await ctx.db.collection('clientes').where('whatsapp', '==', forma).get()).docs);
  } else {
    const ig = id.replace(/^@/, '').toLowerCase();
    if (!/^[a-z0-9._]{1,30}$/.test(ig)) return null;
    docs = (await ctx.db.collection('clientes').where('instagram', '==', ig).get()).docs;
  }
  const ids = [...new Set(docs.map((d) => d.id))];
  if (ids.length > 1) return { ambiguo: true };
  return ids.length ? { clienteId: ids[0] } : null;
}

async function gravarSenha(ctx, clienteId, senha) {
  const sal = paraBase64Url(bytesAleatorios(16));
  const sv = paraBase64Url(bytesAleatorios(18));
  await ctx.db.doc(`clientes_senha/${clienteId}`).set({ sal, hash: await assinaturaDaSenha(ctx, sal, senha), sv, criadaEm: ctx.now() });
  return { clienteId, chave: `s_${sv}` };
}

/** Cria a ficha de uma cliente nova (aparece no app da live, para lançar as compras dela) e o e-mail de entrada. */
async function criarCliente(ctx, { nome, email, whatsapp, instagram = '' }) {
  const ref = ctx.db.collection('clientes').doc();
  const hoje = new Date(ctx.now() - 3 * 3600 * 1000).toISOString().slice(0, 10);
  await ref.set({ nome: U.texto(nome, 80), whatsapp: U.digitos(whatsapp).slice(0, 15), instagram: String(instagram || '').replace(/^@/, '').toLowerCase().slice(0, 40), preExistente: false, criadaEm: hoje });
  await Perfis.salvarPerfil(ctx, ref.id, { email, cpf: '', endereco: {} });
  return ref.id;
}

async function limitar(ctx, chaves) {
  for (const [k, max] of chaves) if (await estaBloqueado(ctx, k, max)) throw muitasTentativas();
}

/** Entrar: e-mail, WhatsApp ou Instagram + senha. */
async function entrarComSenha(ctx, { identificador, senha, ip }) {
  const porIp = `senha:i:${ipDe(ip)}`;
  const porConta = `senha:c:${(await sha256Hex(String(identificador || '').trim().toLowerCase())).slice(0, 32)}`;
  await limitar(ctx, [[porIp, ERROS_POR_IP], [porConta, ERROS_POR_CONTA]]);
  if (typeof senha !== 'string' || !senha || senha.length > 200) throw loginErrado();
  const achada = await acharPorIdentificador(ctx, identificador);
  if (achada && achada.ambiguo) throw new ErroNegocio('identificador_ambiguo', 'Esse número ou Instagram está em mais de um cadastro. Entre com o seu e-mail.', 409);
  const s = achada ? await ctx.db.doc(`clientes_senha/${achada.clienteId}`).get() : null;
  const d = s && s.exists ? s.data() : null;
  const calculada = await assinaturaDaSenha(ctx, d ? d.sal : SAL_FALSO, senha);
  if (!d || !(await textosIguais(calculada, String(d.hash || '')))) {
    await registrarFalha(ctx, porIp);
    await registrarFalha(ctx, porConta);
    if (achada && !d) throw new ErroNegocio('sem_senha', 'Você ainda não criou a sua senha. Toque em “Primeiro acesso”.', 401);
    throw loginErrado();
  }
  return { http: 200, corpo: { ok: true }, cookies: await cookiesDeEntrada(ctx, { clienteId: achada.clienteId, chave: `s_${d.sv}` }) };
}

/**
 * Primeiro acesso de quem já está no cadastro da loja: confirma com o CPF que ela passou para a loja (a "senha de
 * primeiro acesso") e cria a senha dela. Só funciona uma vez: depois, só com a senha (ou a loja zera).
 */
async function primeiroAcesso(ctx, { identificador, cpf, senha, ip }) {
  const porIp = `prim:i:${ipDe(ip)}`;
  const porConta = `prim:c:${(await sha256Hex(String(identificador || '').trim().toLowerCase())).slice(0, 32)}`;
  await limitar(ctx, [[porIp, 12], [porConta, 5]]);
  exigirSenhaBoa(senha);
  const naoConfere = async () => {
    await registrarFalha(ctx, porIp);
    await registrarFalha(ctx, porConta);
    return new ErroNegocio('primeiro_acesso_invalido', 'Não achamos um cadastro com esses dados. Confira o e-mail (ou WhatsApp) e os números do CPF.', 401);
  };
  const achada = await acharPorIdentificador(ctx, identificador);
  if (achada && achada.ambiguo) throw new ErroNegocio('identificador_ambiguo', 'Esse número ou Instagram está em mais de um cadastro. Use o seu e-mail.', 409);
  if (!achada) throw await naoConfere();
  const perfil = await Perfis.lerPerfil(ctx, achada.clienteId);
  const cpfDigitado = U.digitos(cpf);
  if (!perfil.cpf || cpfDigitado.length !== 11 || !(await textosIguais(cpfDigitado, perfil.cpf))) throw await naoConfere();
  const ja = await ctx.db.doc(`clientes_senha/${achada.clienteId}`).get();
  if (ja.exists) throw new ErroNegocio('ja_tem_senha', 'Você já criou a sua senha. Entre com ela, ou peça para a loja zerar se esqueceu.', 409);
  const login = await gravarSenha(ctx, achada.clienteId, senha);
  return { http: 200, corpo: { ok: true }, cookies: await cookiesDeEntrada(ctx, login) };
}

/** Criar conta: qualquer pessoa. Se o e-mail ou o WhatsApp já é de uma cliente da loja, manda para o primeiro acesso. */
async function criarConta(ctx, { nome, email, whatsapp, instagram, senha, ip }) {
  const porIp = `conta:i:${ipDe(ip)}`;
  await limitar(ctx, [[porIp, 8]]);
  const n = U.texto(nome, 80);
  if (n.length < 2) throw new ErroNegocio('nome_invalido', 'Escreva o seu nome.');
  const e = Perfis.normalizarEmail(email);
  if (!Perfis.emailValido(e)) throw new ErroNegocio('email_invalido', 'Esse e-mail não parece válido.');
  const tel = telefoneLimpo(whatsapp);
  if (!tel) throw new ErroNegocio('telefone_invalido', 'WhatsApp com DDD, só números. Exemplo: 47 99999-9999.');
  exigirSenhaBoa(senha);
  const jaEmail = await Perfis.acharLogin(ctx, e);
  const jaTel = await acharPorIdentificador(ctx, tel);
  if (jaEmail || jaTel) {
    throw new ErroNegocio('ja_cadastrada', 'Você já tem cadastro na loja. Toque em “Primeiro acesso” e confirme com o seu CPF (ou entre, se já criou a senha).', 409);
  }
  await registrarFalha(ctx, porIp); // conta quantas contas saem deste endereço
  const clienteId = await criarCliente(ctx, { nome: n, email: e, whatsapp: tel, instagram });
  const login = await gravarSenha(ctx, clienteId, senha);
  return { http: 200, corpo: { ok: true, nova: true }, cookies: await cookiesDeEntrada(ctx, login) };
}

/** A cliente logada troca a senha (as outras sessões dela caem). */
async function trocarSenha(ctx, clienteId, { atual, nova }) {
  exigirSenhaBoa(nova);
  const s = await ctx.db.doc(`clientes_senha/${clienteId}`).get();
  if (s.exists) {
    const d = s.data();
    if (typeof atual !== 'string' || !(await textosIguais(await assinaturaDaSenha(ctx, d.sal, atual), String(d.hash || '')))) {
      throw new ErroNegocio('senha_atual_errada', 'A senha atual não confere.', 403);
    }
  }
  const login = await gravarSenha(ctx, clienteId, nova);
  return { http: 200, corpo: { ok: true }, cookies: await cookiesDeEntrada(ctx, login) };
}

/** A loja zera a senha (ela esqueceu): volta a entrar pelo primeiro acesso, com o CPF. */
async function zerarSenha(ctx, clienteId) {
  await ctx.db.doc(`clientes_senha/${clienteId}`).delete();
  return { ok: true };
}

/** Se a cliente já criou senha (para a loja ver no cadastro). */
async function temSenha(ctx, clienteId) {
  return (await ctx.db.doc(`clientes_senha/${clienteId}`).get()).exists;
}

function sair() {
  return { http: 200, corpo: { ok: true }, cookies: [cookie(COOKIE_DA_CLIENTE, '', 0)] };
}

return { COOKIE_DA_CLIENTE, COOKIE_DO_GOOGLE, DURACAO_CLIENTE_S, retornoDoGoogle, criarSessaoCliente, clienteDaSessao, metodos, pedirCodigo, entrarComCodigo, iniciarGoogle, voltarDoGoogle, sair, sortearCodigo, lerIdToken, entrarComSenha, primeiroAcesso, criarConta, trocarSenha, zerarSenha, temSenha, acharPorIdentificador };
})();

/* ────────────────────────────────────────────────────────────────────────────────────────────────────
 * central_js  —  o arquivo src/central.js (o código abaixo é o do arquivo, sem alteração)
 * ──────────────────────────────────────────────────────────────────────────────────────────────────── */
export const central_js = (() => {
/**
 * "Minha central": o que a cliente logada vê e pode fazer.
 *
 *   painel           peças compradas nas lives (a pagar, pagas, brindes), fretes (cotação, pagamento, rastreio) e perfil
 *   salvarPerfil     WhatsApp, CPF e endereço de entrega (o e-mail é o login: só a loja troca)
 *   pagarPecas       abre o pagamento SÓ das peças em aberto (Asaas/Mercado Pago), com os dados do cadastro dela
 *   pedirEnvio       com as peças já pagas, dentro do prazo da loja: cria o link do frete (só o frete é cobrado) e devolve
 *                    o endereço da página de frete, onde ela cota no Melhor Envio e paga
 *   pedirFrete       (antigo) peças em aberto + frete num pagamento só
 *   preencher        dados para já vir preenchida a página de frete (só de um frete DELA)
 *   cep              rua, bairro e cidade de um CEP (para o formulário de endereço; só para quem está logada)
 *
 * Regra de ouro: o id da cliente vem SEMPRE da sessão (login-cliente.js), nunca do pedido. Nada aqui recebe um clienteId
 * de fora, então uma cliente nunca vê nem mexe no que é de outra.
 */
const Fretes = fretes_js;
const Perfis = perfis_js;
const Listas = listas_js;
const ViaCep = viacep_js;
const { ErroNegocio, lerConfig, numeroEntre } = dados_js;
const U = util_js;

const centavos = (v) => Math.round(Number(v) * 100) || 0;
const JA_PAGOS = ['pago', 'etiqueta', 'postado', 'entregue'];
const DIA_MS = 86400000;

/** Último dia (AAAA-MM-DD) para pedir o envio de uma peça da live de `data`; '' = sem prazo. */
function prazoDoEnvio(data, dias) {
  if (!dias || !/^\d{4}-\d{2}-\d{2}$/.test(data || '')) return '';
  return new Date(Date.parse(`${data}T12:00:00Z`) + dias * DIA_MS).toISOString().slice(0, 10);
}
const hojeEmBrasilia = (agora) => new Date(agora - 3 * 3600000).toISOString().slice(0, 10);

/**
 * Onde cada peça está: num pagamento de peças aberto, num envio aberto, ou já enviada (frete pago com ela no pacote).
 * Vale também para os links antigos (peças + frete juntos): pagas por eles já foram junto no pacote.
 */
function mapaDosFretes(fretes) {
  const pagando = new Map();
  const noEnvio = new Map();
  const enviadas = new Set();
  for (const f of fretes) {
    const aberto = Fretes.ANTES_DO_PAGAMENTO.includes(f.status);
    const pecas = Array.isArray(f.pecas) ? f.pecas : [];
    const itens = Array.isArray(f.itens) ? f.itens : [];
    if (f.tipo === 'pecas') {
      if (aberto) for (const p of pecas) pagando.set(p.id, f.id);
      continue;
    }
    for (const p of [...pecas, ...itens]) {
      if (aberto) noEnvio.set(p.id, f.id);
      else if (JA_PAGOS.includes(f.status)) enviadas.add(p.id);
    }
  }
  return { pagando, noEnvio, enviadas };
}

async function fichaDa(ctx, clienteId) {
  const s = await ctx.db.doc(`clientes/${clienteId}`).get();
  if (!s.exists) throw new ErroNegocio('sem_cadastro', 'Não achamos o seu cadastro. Fale com a loja pelo WhatsApp.', 404);
  return s.data();
}

/** CPF só com o meio à mostra (quem pegar o celular dela aberto não leva o CPF inteiro). */
function cpfMascarado(cpf) {
  const d = U.digitos(cpf);
  return d.length === 11 ? `***.${d.slice(3, 6)}.${d.slice(6, 9)}-**` : '';
}

async function vendasDa(ctx, clienteId) {
  return (await ctx.db.collection('vendas').where('clienteId', '==', clienteId).get()).docs;
}

/** O frete como a cliente vê: sem token interno de pagamento, sem CPF, sem nada da loja. */
function freteParaCliente(f, listas = new Map(), agora = 0) {
  const pag = f.pagamento || null;
  const r = f.rastreio || null;
  return {
    id: f.id,
    status: f.status,
    criadoEm: f.criadoEm || 0,
    atualizadoEm: f.atualizadoEm || 0,
    pedidoPelaCliente: f.pedidoPelaCliente === true,
    tipo: f.tipo === 'pecas' || f.tipo === 'envio' ? f.tipo : '',
    pecaIds: f.tipo === 'pecas' && Array.isArray(f.pecas) ? f.pecas.map((p) => p.id) : [],
    itens: (Array.isArray(f.itens) ? f.itens : []).map((p) => ({ nome: p.nome, valorCentavos: p.centavos })),
    pecas: (Array.isArray(f.pecas) ? f.pecas : []).map((p) => ({ nome: p.nome, valorCentavos: p.centavos })),
    descontoCentavos: f.descontoCentavos || 0,
    pecasCentavos: f.pecasCentavos || 0,
    cidade: f.cidade || '',
    uf: f.uf || '',
    servico: f.servico ? { empresa: f.servico.empresa, nome: f.servico.nome, precoCentavos: f.servico.precoCentavos, prazoDias: f.servico.prazoDias } : null,
    pagamento: pag ? { status: pag.status, valorCentavos: pag.valorCentavos || 0, pagoEm: pag.pagoEm || 0, expiraEm: pag.expiraEm || 0 } : null,
    despachadoEm: f.status === 'etiqueta' ? f.despachadoEm || 0 : 0,
    rastreio: r && (r.codigo || r.status) ? { codigo: r.codigo || '', url: r.url || '', status: r.status || '', postadoEm: r.postadoEm || 0, entregueEm: r.entregueEm || 0 } : null,
    // o link da página de frete é dela: a central só mostra enquanto ele serve para alguma coisa
    link: f.status !== 'cancelado' && f.tipo !== 'pecas' && f.token ? `/f/${f.token}` : '',
    lista: Listas.paraCliente(listas.get(f.listaId) || null, agora),
  };
}

/**
 * Uma cobrança aberta (peças ou envio) que não bate mais com as peças: a peça foi apagada, mudou de preço,
 * já foi paga por outro pagamento ou (no envio) deixou de estar paga. Devolve o motivo, ou '' se ainda vale.
 */
function motivoDesatualizada(f, vendasPorId) {
  if (!Fretes.ANTES_DO_PAGAMENTO.includes(f.status)) return '';
  if (f.tipo === 'pecas') {
    for (const p of Array.isArray(f.pecas) ? f.pecas : []) {
      const v = vendasPorId.get(p.id);
      if (!v) return 'peca_apagada';
      if (v.pago === true) return 'peca_ja_paga';
      if (centavos(v.valor) !== p.centavos) return 'preco_mudou';
    }
  } else if (f.tipo === 'envio') {
    for (const p of Array.isArray(f.itens) ? f.itens : []) {
      const v = vendasPorId.get(p.id);
      if (!v) return 'peca_apagada';
      if (v.pago !== true) return 'peca_nao_paga';
    }
  }
  return '';
}

/**
 * Cancela as cobranças abertas desatualizadas (e exclui a fatura antiga no Asaas). Antes confere o pagamento:
 * se ela pagou nesse meio-tempo, não cancela. Devolve a lista de fretes já com os status novos.
 */
async function revisarCobrancas(ctx, fretes, vendasPorId) {
  const saida = [];
  for (const f of fretes) {
    const motivo = motivoDesatualizada(f, vendasPorId);
    if (!motivo) {
      saida.push(f);
      continue;
    }
    try {
      if (f.status === 'aguardando_pagamento') await Fretes.sincronizarPagamento(ctx, f.id).catch(() => null);
      const s = await ctx.db.doc(`fretes/${f.id}`).get();
      const atual = s.exists ? { id: f.id, ...s.data() } : f;
      if (!Fretes.ANTES_DO_PAGAMENTO.includes(atual.status)) {
        saida.push(atual);
        continue;
      }
      await Fretes.cancelarFrete(ctx, f.id);
      await ctx.db.doc(`fretes/${f.id}`).update({ canceladoMotivo: motivo });
      saida.push({ ...atual, status: 'cancelado', canceladoMotivo: motivo });
      ctx.log.info('Cobrança desatualizada cancelada', { freteId: f.id, motivo });
    } catch (e) {
      ctx.log.warn('Não foi possível cancelar a cobrança desatualizada', { freteId: f.id, motivo: U.limparParaLog(e && e.message) });
      saida.push(f);
    }
  }
  return saida;
}

/** Rotina: revisa as cobranças abertas de peças e de envio de todas as clientes (no máximo `limite` por rodada). */
async function revisarCobrancasAbertas(ctx, limite = 20) {
  let revisadas = 0;
  for (const status of Fretes.ANTES_DO_PAGAMENTO) {
    const q = await ctx.db.collection('fretes').where('status', '==', status).get();
    for (const d of q.docs) {
      const f = { id: d.id, ...d.data() };
      if (f.tipo !== 'pecas' && f.tipo !== 'envio') continue;
      if (revisadas >= limite) return revisadas;
      revisadas += 1;
      const ids = [...(f.pecas || []), ...(f.itens || [])].map((p) => p.id);
      const vendas = new Map();
      for (const id of ids) {
        const v = await ctx.db.doc(`vendas/${id}`).get();
        if (v.exists) vendas.set(id, v.data());
      }
      await revisarCobrancas(ctx, [f], vendas);
    }
  }
  return revisadas;
}

async function painel(ctx, clienteId) {
  const ficha = await fichaDa(ctx, clienteId);
  const [perfil, vendas, fretesBrutos, cfg] = await Promise.all([Perfis.lerPerfil(ctx, clienteId), vendasDa(ctx, clienteId), Fretes.fretesDaCliente(ctx, clienteId), lerConfig(ctx)]);
  const fretes = await revisarCobrancas(ctx, fretesBrutos, new Map(vendas.map((d) => [d.id, d.data() || {}])));
  const mapa = mapaDosFretes(fretes);
  const dias = cfg.central.prazoEnvioDias;
  const agora = ctx.now();
  const hoje = hojeEmBrasilia(agora);
  const listaAtual = await Listas.atual(ctx);
  const recentes = fretes.sort((a, b) => (b.criadoEm || 0) - (a.criadoEm || 0)).slice(0, 60);
  const listas = new Map();
  for (const id of new Set(recentes.map((f) => f.listaId).filter(Boolean))) listas.set(id, await Listas.ler(ctx, id));

  const pecas = vendas
    .map((d) => ({ id: d.id, v: d.data() || {} }))
    .filter(({ v }) => v.data)
    .map(({ id, v }) => ({
      id,
      nome: U.texto(v.peca, 160) || 'Peça',
      codigo: U.texto(v.codigo, 40),
      data: v.data,
      valorCentavos: centavos(v.valor),
      pago: v.pago === true,
      brinde: v.brinde === true,
      brindeUsado: v.brinde === true && !!v.usadoNoFrete,
      noFrete: mapa.noEnvio.get(id) || mapa.pagando.get(id) || '',
      pagando: mapa.pagando.get(id) || '',
      noEnvio: mapa.noEnvio.get(id) || '',
      enviada: mapa.enviadas.has(id),
      prazoEnvio: prazoDoEnvio(v.data, dias),
      prazoVencido: !!dias && prazoDoEnvio(v.data, dias) < hoje,
    }))
    .sort((a, b) => b.data.localeCompare(a.data) || a.nome.localeCompare(b.nome));

  const nome = U.texto(ficha.nome, 80);
  return {
    cliente: {
      nome,
      primeiroNome: nome.split(' ')[0] || '',
      whatsapp: U.digitos(ficha.whatsapp).slice(0, 15),
      instagram: U.texto(ficha.instagram, 40),
      email: perfil.email,
      cpf: cpfMascarado(perfil.cpf),
      temCpf: !!perfil.cpf,
      endereco: perfil.endereco,
    },
    pecas,
    fretes: recentes.map((f) => freteParaCliente(f, listas, agora)),
    loja: {
      whatsapp: cfg.remetente.telefone || '',
      podePedirFrete: cfg.central.ativa && !!cfg.origemCep,
      podePagarPecas: cfg.central.ativa,
      prazoEnvioDias: dias,
      lista: listaAtual ? Listas.paraCliente(listaAtual, agora) : null,
    },
  };
}

/**
 * Painel da dona: clientes com peças pagas que ainda NÃO pediram o envio (estão só juntando na sacolinha).
 * Peças num pedido de envio aberto ou já enviadas ficam de fora; brindes também.
 */
async function sacolinhasAtivas(ctx) {
  const cfg = await lerConfig(ctx);
  const dias = cfg.central.prazoEnvioDias;
  const hoje = hojeEmBrasilia(ctx.now());
  const [qf, qv, qc] = await Promise.all([ctx.db.collection('fretes').get(), ctx.db.collection('vendas').where('pago', '==', true).get(), ctx.db.collection('clientes').get()]);
  const mapa = mapaDosFretes(qf.docs.map((d) => ({ id: d.id, ...d.data() })));
  const fichas = new Map(qc.docs.map((d) => [d.id, d.data() || {}]));
  const porCliente = new Map();
  for (const d of qv.docs) {
    const v = d.data() || {};
    if (v.brinde === true || !v.clienteId || !v.data || mapa.enviadas.has(d.id) || mapa.noEnvio.has(d.id) || mapa.pagando.has(d.id)) continue;
    if (!porCliente.has(v.clienteId)) porCliente.set(v.clienteId, []);
    porCliente.get(v.clienteId).push({
      id: d.id,
      nome: U.texto(v.peca, 160) || 'Peça',
      codigo: U.texto(v.codigo, 40),
      data: v.data,
      valorCentavos: centavos(v.valor),
      prazoVencido: !!dias && prazoDoEnvio(v.data, dias) < hoje,
    });
  }
  const clientes = [...porCliente.entries()].map(([clienteId, pecas]) => {
    const ficha = fichas.get(clienteId) || {};
    pecas.sort((a, b) => String(a.data).localeCompare(String(b.data)));
    return {
      clienteId,
      nome: U.texto(ficha.nome, 80) || 'Cliente',
      whatsapp: U.texto(ficha.whatsapp, 20),
      pecas,
      totalCentavos: pecas.reduce((t, p) => t + p.valorCentavos, 0),
      desde: pecas[0].data,
    };
  });
  clientes.sort((a, b) => String(a.desde).localeCompare(String(b.desde)) || a.nome.localeCompare(b.nome));
  return { clientes };
}

/** Ela atualiza WhatsApp, CPF e endereço. O e-mail continua o mesmo (é o login dela). */
async function salvarPerfil(ctx, clienteId, entrada) {
  const e = entrada && typeof entrada === 'object' ? entrada : {};
  await fichaDa(ctx, clienteId);
  const atual = await Perfis.lerPerfil(ctx, clienteId);
  // CPF em branco = manter o que já está (a tela mostra só o final dele)
  const cpf = U.digitos(e.cpf) ? U.digitos(e.cpf) : atual.cpf;
  const novo = await Perfis.salvarPerfil(ctx, clienteId, { email: atual.email, cpf, endereco: e.endereco || {} });
  const whats = U.digitos(e.whatsapp);
  if (e.whatsapp !== undefined) {
    if (whats && (whats.length < 10 || whats.length > 13)) throw new ErroNegocio('telefone_invalido', 'WhatsApp com DDD, só números. Exemplo: 47 99999-9999.');
    if (whats) await ctx.db.doc(`clientes/${clienteId}`).set({ whatsapp: whats }, { merge: true });
  }
  return { ok: true, cpf: cpfMascarado(novo.cpf), endereco: novo.endereco };
}

const mesmoConjunto = (a, b) => a.length === b.length && a.every((x) => b.includes(x));

/**
 * Cria (ou reaproveita) o link de frete com as peças em aberto que ela escolheu. Se nenhuma for escolhida, vão todas.
 * Um link em aberto SEM pagamento começado com alguma dessas peças é cancelado e refeito; com pagamento em andamento,
 * ela é mandada de volta para ele (dois pagamentos das mesmas peças nunca ficam abertos ao mesmo tempo).
 */
async function pedirFrete(ctx, clienteId, entrada) {
  const cfg = await lerConfig(ctx);
  if (!cfg.central.ativa) throw new ErroNegocio('central_fechada', 'Por enquanto a loja manda o link do frete pelo WhatsApp.', 403);
  if (!cfg.origemCep) throw new ErroNegocio('sem_origem', 'A loja ainda está configurando os envios. Fale com ela pelo WhatsApp.', 503);
  const ficha = await fichaDa(ctx, clienteId);
  const vendas = await vendasDa(ctx, clienteId);
  const emAberto = vendas.filter((d) => {
    const v = d.data() || {};
    return v.pago !== true && v.brinde !== true && Number(v.valor) > 0;
  });
  const pedidas = Array.isArray(entrada && entrada.vendaIds) && entrada.vendaIds.length ? [...new Set(entrada.vendaIds)] : emAberto.map((d) => d.id);
  if (!pedidas.length) throw new ErroNegocio('sem_pecas', 'Você não tem peças esperando pagamento. Se precisa combinar um envio, fale com a loja.', 409);
  if (!pedidas.every((id) => emAberto.some((d) => d.id === id))) throw new ErroNegocio('peca_invalida', 'Uma das peças já foi paga ou saiu da sua lista. Atualize a página e tente de novo.', 409);

  const abertos = (await Fretes.fretesDaCliente(ctx, clienteId)).filter((f) => Fretes.ANTES_DO_PAGAMENTO.includes(f.status));
  for (const f of abertos) {
    const ids = (Array.isArray(f.pecas) ? f.pecas : []).map((p) => p.id);
    if (mesmoConjunto(ids, pedidas)) return { link: `/f/${f.token}`, reaproveitado: true };
  }
  const agora = ctx.now();
  for (const f of abertos) {
    const ids = (Array.isArray(f.pecas) ? f.pecas : []).map((p) => p.id);
    if (!ids.some((id) => pedidas.includes(id))) continue;
    const pagando = f.pagamento && f.pagamento.status === 'pending' && f.pagamento.expiraEm > agora;
    if (pagando) {
      throw new ErroNegocio('pagamento_aberto', 'Você já tem um pagamento aberto com essas peças. Termine por ele, ou peça para a loja cancelar e refazer.', 409, { link: `/f/${f.token}` });
    }
    await Fretes.cancelarFrete(ctx, f.id);
  }

  const caixa = cfg.caixas.find((c) => c.id === cfg.central.caixaId) || cfg.caixas[0];
  const pesoKg = Math.round(Math.min(30, cfg.central.pesoBaseKg + cfg.central.pesoPorPecaKg * pedidas.length) * 1000) / 1000;
  const soma = emAberto.filter((d) => pedidas.includes(d.id)).reduce((t, d) => t + Number(d.data().valor || 0), 0);
  const r = await Fretes.criarFrete(
    ctx,
    { email: 'pedido pela cliente' },
    {
      clienteId,
      clienteNome: U.texto(ficha.nome, 80),
      whatsapp: ficha.whatsapp,
      caixaId: caixa.id,
      pesoKg: numeroEntre(pesoKg, 0.01, 30, 0.3),
      valorDeclarado: Math.min(10000, Math.max(1, Math.round(soma * 100) / 100)),
      vendaIds: pedidas,
      pedidoPelaCliente: true,
    },
  );
  return { link: `/f/${r.token}`, reaproveitado: false };
}

/** Ela escolheu peças em aberto e quer pagar só elas agora. Devolve o endereço do pagamento (Asaas ou Mercado Pago). */
async function pagarPecas(ctx, clienteId, entrada) {
  const cfg = await lerConfig(ctx);
  if (!cfg.central.ativa) throw new ErroNegocio('central_fechada', 'Por enquanto a loja manda o pagamento pelo WhatsApp.', 403);
  const ficha = await fichaDa(ctx, clienteId);
  const perfil = await Perfis.lerPerfil(ctx, clienteId);
  if (!U.cpfValido(perfil.cpf)) throw new ErroNegocio('sem_cpf', 'Para pagar pelo site, preencha o seu CPF em Meus dados.', 409, { aba: 'perfil' });
  const vendas = await vendasDa(ctx, clienteId);
  const emAberto = vendas.filter((d) => {
    const v = d.data() || {};
    return v.pago !== true && v.brinde !== true && Number(v.valor) > 0;
  });
  const pedidas = Array.isArray(entrada && entrada.vendaIds) && entrada.vendaIds.length ? [...new Set(entrada.vendaIds)] : emAberto.map((d) => d.id);
  if (!pedidas.length) throw new ErroNegocio('sem_pecas', 'Você não tem peças esperando pagamento.', 409);
  if (!pedidas.every((id) => emAberto.some((d) => d.id === id))) throw new ErroNegocio('peca_invalida', 'Uma das peças já foi paga ou saiu da sua lista. Atualize a página e tente de novo.', 409);

  // Um pagamento aberto com exatamente essas peças (e os mesmos preços): continua nele. Com parte delas e ainda sem cobrança: refaz.
  // Antes, cancela as cobranças que não batem mais com as peças (peça apagada, preço mudou).
  const revisados = await revisarCobrancas(ctx, await Fretes.fretesDaCliente(ctx, clienteId), new Map(vendas.map((d) => [d.id, d.data() || {}])));
  const abertos = revisados.filter((f) => Fretes.ANTES_DO_PAGAMENTO.includes(f.status));
  const agora = ctx.now();
  let id = '';
  for (const f of abertos) {
    const ids = (Array.isArray(f.pecas) ? f.pecas : []).map((p) => p.id);
    if (!ids.some((x) => pedidas.includes(x))) continue;
    if (f.tipo === 'pecas' && mesmoConjunto(ids, pedidas)) {
      id = f.id;
      continue;
    }
    const pagando = f.pagamento && f.pagamento.status === 'pending' && f.pagamento.expiraEm > agora;
    if (pagando) throw new ErroNegocio('pagamento_aberto', 'Você já tem um pagamento aberto com essas peças. Termine por ele ou escolha as mesmas peças.', 409);
    await Fretes.cancelarFrete(ctx, f.id);
  }
  if (!id) id = (await Fretes.criarCobrancaPecas(ctx, { clienteId, clienteNome: ficha.nome, whatsapp: ficha.whatsapp, vendaIds: pedidas })).id;
  const email = U.emailValido(perfil.email) ? perfil.email : '';
  const r = await Fretes.pagarCobrancaPecas(ctx, id, {
    nome: U.texto(ficha.nome, 80),
    telefone: U.limparTelefone(ficha.whatsapp) || '',
    email,
    cpf: perfil.cpf,
  });
  return { url: r.url, quitado: !!r.quitado };
}

/** Confere na hora os pagamentos de peças em aberto dela (volta do Asaas/Mercado Pago para a central). */
async function conferirPagamentos(ctx, clienteId) {
  const abertos = (await Fretes.fretesDaCliente(ctx, clienteId)).filter((f) => f.status === 'aguardando_pagamento');
  for (const f of abertos.slice(0, 3)) {
    await Fretes.sincronizarPagamento(ctx, f.id, { minIntervaloMs: 4000 }).catch((e) => ctx.log.warn('Falha ao conferir pagamento da central', { motivo: U.limparParaLog(e && e.message) }));
  }
  return painel(ctx, clienteId);
}

/**
 * Peças já pagas, dentro do prazo: cria (ou reaproveita) o link de envio. Só o frete é cobrado lá.
 * Se nenhuma for escolhida, vão todas as que podem ir.
 */
async function pedirEnvio(ctx, clienteId, entrada) {
  const cfg = await lerConfig(ctx);
  if (!cfg.central.ativa) throw new ErroNegocio('central_fechada', 'Por enquanto a loja combina o envio pelo WhatsApp.', 403);
  if (!cfg.origemCep) throw new ErroNegocio('sem_origem', 'A loja ainda está configurando os envios. Fale com ela pelo WhatsApp.', 503);
  const ficha = await fichaDa(ctx, clienteId);
  const vendas = await vendasDa(ctx, clienteId);
  const fretes = await Fretes.fretesDaCliente(ctx, clienteId);
  const mapa = mapaDosFretes(fretes);
  const dias = cfg.central.prazoEnvioDias;
  const hoje = hojeEmBrasilia(ctx.now());
  const prontas = vendas.filter((d) => {
    const v = d.data() || {};
    return v.pago === true && v.brinde !== true && !mapa.enviadas.has(d.id) && !mapa.pagando.has(d.id);
  });
  const dentroDoPrazo = (d) => !dias || prazoDoEnvio(d.data().data, dias) >= hoje;
  const pedidas = Array.isArray(entrada && entrada.vendaIds) && entrada.vendaIds.length ? [...new Set(entrada.vendaIds)] : prontas.filter(dentroDoPrazo).map((d) => d.id);
  if (!pedidas.length) throw new ErroNegocio('sem_pecas', 'Você não tem peças pagas esperando envio.', 409);
  const escolhidas = pedidas.map((id) => prontas.find((d) => d.id === id));
  if (escolhidas.some((d) => !d)) throw new ErroNegocio('peca_invalida', 'Uma das peças ainda não foi paga ou já foi enviada. Atualize a página e tente de novo.', 409);
  if (escolhidas.some((d) => !dentroDoPrazo(d))) throw new ErroNegocio('prazo_vencido', 'O prazo para pedir o envio de uma das peças já passou. Fale com a loja pelo WhatsApp.', 409);

  // Lista da semana: só dá para pedir o envio enquanto a lista está recebendo pedidos (da abertura ao fechamento).
  const lista = await Listas.atual(ctx);
  if (cfg.central.listaSemanal && !Listas.recebendo(lista, ctx.now())) {
    const quando = lista && lista.abertura > ctx.now() ? ` Abre ${Listas.quando(lista.abertura)}.` : '';
    throw new ErroNegocio('envios_fechados', `Os pedidos de envio desta semana estão fechados.${quando} Suas peças pagas continuam guardadas na sacolinha.`, 409, { abertura: lista ? lista.abertura : 0 });
  }

  const abertos = fretes.filter((f) => f.tipo === 'envio' && Fretes.ANTES_DO_PAGAMENTO.includes(f.status));
  for (const f of abertos) {
    const ids = (Array.isArray(f.itens) ? f.itens : []).map((p) => p.id);
    if (mesmoConjunto(ids, pedidas)) return { link: `/f/${f.token}`, reaproveitado: true };
  }
  const agora = ctx.now();
  for (const f of abertos) {
    const ids = (Array.isArray(f.itens) ? f.itens : []).map((p) => p.id);
    if (!ids.some((id) => pedidas.includes(id))) continue;
    const pagando = f.pagamento && f.pagamento.status === 'pending' && f.pagamento.expiraEm > agora;
    if (pagando) throw new ErroNegocio('pagamento_aberto', 'Você já tem um frete aberto com essas peças. Termine por ele.', 409, { link: `/f/${f.token}` });
    await Fretes.cancelarFrete(ctx, f.id);
  }

  const caixa = cfg.caixas.find((c) => c.id === cfg.central.caixaId) || cfg.caixas[0];
  const pesoKg = Math.round(Math.min(30, cfg.central.pesoBaseKg + cfg.central.pesoPorPecaKg * pedidas.length) * 1000) / 1000;
  const soma = escolhidas.reduce((t, d) => t + Number(d.data().valor || 0), 0);
  const r = await Fretes.criarFrete(
    ctx,
    { email: 'pedido pela cliente' },
    {
      clienteId,
      clienteNome: U.texto(ficha.nome, 80),
      whatsapp: ficha.whatsapp,
      caixaId: caixa.id,
      pesoKg: numeroEntre(pesoKg, 0.01, 30, 0.3),
      valorDeclarado: Math.min(10000, Math.max(1, Math.round(soma * 100) / 100)),
      itensIds: pedidas,
      pedidoPelaCliente: true,
      ...(lista ? { listaId: lista.id } : {}),
    },
  );
  return { link: `/f/${r.token}`, reaproveitado: false, lista: lista ? Listas.paraCliente(lista, ctx.now()) : null };
}

/** Dados para preencher a página de frete. Só para um frete DELA; de outra pessoa, nada (como se não estivesse logada). */
async function preencher(ctx, clienteId, token) {
  if (typeof token !== 'string' || !/^[A-Za-z0-9_-]{32}$/.test(token)) return { dados: null };
  const q = await ctx.db.collection('fretes').where('token', '==', token).limit(1).get();
  if (q.empty || q.docs[0].data().clienteId !== clienteId) return { dados: null };
  const ficha = await fichaDa(ctx, clienteId);
  const p = await Perfis.lerPerfil(ctx, clienteId);
  return {
    dados: {
      nome: U.texto(ficha.nome, 80),
      telefone: U.digitos(ficha.whatsapp).slice(-11),
      email: p.email,
      cpf: p.cpf,
      cep: p.endereco.cep,
      rua: p.endereco.rua,
      numero: p.endereco.numero,
      complemento: p.endereco.complemento,
      bairro: p.endereco.bairro,
      cidade: p.endereco.cidade,
      uf: p.endereco.uf,
    },
  };
}

/** Endereço de um CEP (o navegador da cliente não fala com o ViaCEP direto: a página só conversa com o próprio site). */
async function cep(ctx, bruto) {
  const c = U.limparCep(bruto);
  if (!c) throw new ErroNegocio('cep_invalido', 'CEP inválido. Confira os 8 números.');
  const r = await ViaCep.consultar(ctx, c);
  if (!r.ok) {
    if (r.naoEncontrado) throw new ErroNegocio('cep_nao_encontrado', 'Não achamos esse CEP. Confira os números.', 404);
    return { cep: c, endereco: null };
  }
  return { cep: c, endereco: { rua: r.endereco.rua, bairro: r.endereco.bairro, cidade: r.endereco.cidade, uf: r.endereco.uf } };
}

return { painel, sacolinhasAtivas, revisarCobrancas, revisarCobrancasAbertas, motivoDesatualizada, salvarPerfil, pedirFrete, pagarPecas, conferirPagamentos, pedirEnvio, preencher, cep, cpfMascarado, prazoDoEnvio, JA_PAGOS };
})();

/* ────────────────────────────────────────────────────────────────────────────────────────────────────
 * live_js  —  o arquivo src/live.js (o código abaixo é o do arquivo, sem alteração)
 * ──────────────────────────────────────────────────────────────────────────────────────────────────── */
export const live_js = (() => {
/**
 * O aviso "estamos ao vivo": a equipe liga quando a live começa e desliga quando acaba; as clientes veem na Minha central
 * (inclusive na tela de entrada, antes de logar). Se ninguém desligar, o aviso some sozinho depois de 6 horas.
 *
 *   loja/live   { aoVivo, desde, ate, por }
 */
const { ErroNegocio, lerConfig } = dados_js;

const DURACAO_MAXIMA_MS = 6 * 3600 * 1000;

/** O que qualquer pessoa pode saber: se está ao vivo agora, desde quando, e o Instagram da loja. */
async function statusDaLive(ctx) {
  const [s, cfg] = await Promise.all([ctx.db.doc('loja/live').get(), lerConfig(ctx)]);
  const d = s.exists ? s.data() : {};
  const aoVivo = d.aoVivo === true && Number(d.ate) > ctx.now();
  return { aoVivo, desde: aoVivo ? Number(d.desde) || 0 : 0, instagram: cfg.central.instagram };
}

/** Liga ou desliga o aviso (equipe ou dona, logadas). */
async function marcarLive(ctx, eu, entrada) {
  const aoVivo = entrada && entrada.aoVivo;
  if (typeof aoVivo !== 'boolean') throw new ErroNegocio('parametro_invalido', 'Diga se a live começou (sim) ou acabou (não).');
  const agora = ctx.now();
  await ctx.db.doc('loja/live').set(aoVivo ? { aoVivo: true, desde: agora, ate: agora + DURACAO_MAXIMA_MS, por: String(eu.email || '').slice(0, 120) } : { aoVivo: false, desde: 0, ate: 0, por: String(eu.email || '').slice(0, 120) });
  return statusDaLive(ctx);
}

return { statusDaLive, marcarLive };
})();
