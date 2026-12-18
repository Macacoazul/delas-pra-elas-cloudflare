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

export { criarSessaoCliente, clienteDaSessao, metodos, pedirCodigo, entrarComCodigo, iniciarGoogle, voltarDoGoogle, sair, sortearCodigo, lerIdToken, entrarComSenha, primeiroAcesso, criarConta, trocarSenha, zerarSenha, temSenha, acharPorIdentificador };
