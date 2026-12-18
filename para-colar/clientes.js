/**
 * Delas pra Elas — clientes.js
 * As clientes: perfil cifrado (e-mail, CPF, endereço), importação da planilha e a área da cliente.
 *
 * Arquivo gerado por "npm run colar" (o texto de verdade fica nas pastas src/, app/ e site/ do projeto).
 * Cole o arquivo INTEIRO, num arquivo com o nome clientes.js no editor do Cloudflare. Não precisa mudar nada nele.
 *
 * Dentro, nesta ordem: perfis.js, login-cliente.js, central.js, live.js.
 * Cada bloco é um arquivo de src/ (o mesmo código, com os comentários); o que um arquivo exporta, o bloco entrega
 * no "return" do fim; o que um arquivo importa, o bloco pega do bloco de origem no começo.
 */
import { cripto_js, dados_js, http_js, util_js } from './base.js';
import { acesso_js, fretes_js } from './negocio.js';
import { viacep_js } from './servicos.js';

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
 *   pedirFrete       cria o link de frete com as peças em aberto (caixa e peso dos ajustes da loja) e devolve o endereço
 *                    da página de frete, onde ela cota no Melhor Envio e paga no Asaas/Mercado Pago, como sempre
 *   preencher        dados para já vir preenchida a página de frete (só de um frete DELA)
 *   cep              rua, bairro e cidade de um CEP (para o formulário de endereço; só para quem está logada)
 *
 * Regra de ouro: o id da cliente vem SEMPRE da sessão (login-cliente.js), nunca do pedido. Nada aqui recebe um clienteId
 * de fora, então uma cliente nunca vê nem mexe no que é de outra.
 */
const Fretes = fretes_js;
const Perfis = perfis_js;
const ViaCep = viacep_js;
const { ErroNegocio, lerConfig, numeroEntre } = dados_js;
const U = util_js;

const centavos = (v) => Math.round(Number(v) * 100) || 0;
const JA_PAGOS = ['pago', 'etiqueta', 'postado', 'entregue'];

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
function freteParaCliente(f) {
  const pag = f.pagamento || null;
  const r = f.rastreio || null;
  return {
    id: f.id,
    status: f.status,
    criadoEm: f.criadoEm || 0,
    atualizadoEm: f.atualizadoEm || 0,
    pedidoPelaCliente: f.pedidoPelaCliente === true,
    pecas: (Array.isArray(f.pecas) ? f.pecas : []).map((p) => ({ nome: p.nome, valorCentavos: p.centavos })),
    descontoCentavos: f.descontoCentavos || 0,
    pecasCentavos: f.pecasCentavos || 0,
    cidade: f.cidade || '',
    uf: f.uf || '',
    servico: f.servico ? { empresa: f.servico.empresa, nome: f.servico.nome, precoCentavos: f.servico.precoCentavos, prazoDias: f.servico.prazoDias } : null,
    pagamento: pag ? { status: pag.status, valorCentavos: pag.valorCentavos || 0, pagoEm: pag.pagoEm || 0, expiraEm: pag.expiraEm || 0 } : null,
    rastreio: r && (r.codigo || r.status) ? { codigo: r.codigo || '', url: r.url || '', status: r.status || '', postadoEm: r.postadoEm || 0, entregueEm: r.entregueEm || 0 } : null,
    // o link da página de frete é dela: a central só mostra enquanto ele serve para alguma coisa
    link: f.status !== 'cancelado' && f.token ? `/f/${f.token}` : '',
  };
}

async function painel(ctx, clienteId) {
  const ficha = await fichaDa(ctx, clienteId);
  const [perfil, vendas, fretes, cfg] = await Promise.all([Perfis.lerPerfil(ctx, clienteId), vendasDa(ctx, clienteId), Fretes.fretesDaCliente(ctx, clienteId), lerConfig(ctx)]);
  const abertos = fretes.filter((f) => Fretes.ANTES_DO_PAGAMENTO.includes(f.status));
  const noLink = new Map();
  for (const f of abertos) for (const p of Array.isArray(f.pecas) ? f.pecas : []) noLink.set(p.id, f.id);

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
      noFrete: noLink.get(id) || '',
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
    fretes: fretes.sort((a, b) => (b.criadoEm || 0) - (a.criadoEm || 0)).slice(0, 60).map(freteParaCliente),
    loja: {
      whatsapp: cfg.remetente.telefone || '',
      podePedirFrete: cfg.central.ativa && !!cfg.origemCep,
    },
  };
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

return { painel, salvarPerfil, pedirFrete, preencher, cep, cpfMascarado, JA_PAGOS };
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
