/**
 * Login das clientes na "Minha central": código de 6 números por e-mail, ou a conta do Google.
 *
 * Quem pode entrar: só quem tem o e-mail no cadastro da loja (o índice clientes_login, ver perfis.js). Ninguém cria conta
 * sozinha, e não existe senha de cliente para vazar.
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
import { assinar, assinaturaConfere, bytesAleatorios, chaveDerivada, paraBase64Url, deBase64UrlEstrito, sha256Hex, textosIguais } from './cripto.js';
import { ErroNegocio, lerCredenciais, lerConfig } from './dados.js';
import { requisitar } from './http.js';
import { estaBloqueado, registrarFalha, valorDoCookie } from './acesso.js';
import * as Perfis from './perfis.js';
import * as U from './util.js';

export const COOKIE_DA_CLIENTE = 'dpe_cliente';
export const COOKIE_DO_GOOGLE = 'dpe_google';
export const DURACAO_CLIENTE_S = 30 * 24 * 3600;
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
  return { google: !!(cred.google.clientId && cred.google.clientSecret), email: !!(cred.resend.apiKey && cfg.central.emailDe) };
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
export const retornoDoGoogle = (origem) => `${origem}/api/cliente/google/retorno`;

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
    scope: 'openid email',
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
  const login = await Perfis.acharLogin(ctx, p.email);
  if (!login) return voltarPara('sem_cadastro');
  return { http: 302, redirecionar: PAGINA, cookies: await cookiesDeEntrada(ctx, login) };
}

function sair() {
  return { http: 200, corpo: { ok: true }, cookies: [cookie(COOKIE_DA_CLIENTE, '', 0)] };
}

export { criarSessaoCliente, clienteDaSessao, metodos, pedirCodigo, entrarComCodigo, iniciarGoogle, voltarDoGoogle, sair, sortearCodigo, lerIdToken };
