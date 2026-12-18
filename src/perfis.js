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
import { ErroNegocio } from './dados.js';
import { chaveDerivada, assinar } from './cripto.js';
import * as U from './util.js';

const EMAIL = /^[^\s@<>()[\]\\,;:"]{1,64}@[A-Za-z0-9.-]{1,180}\.[A-Za-z]{2,24}$/;
const ID = /^[A-Za-z0-9_-]{1,64}$/;
const POR_RODADA = 25;

export const normalizarEmail = (v) => String(v || '').trim().toLowerCase();
export const emailValido = (v) => EMAIL.test(normalizarEmail(v)) && normalizarEmail(v).length <= 120;
const normNome = (s) => String(s || '').trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ');

/**
 * Forma "canônica" do e-mail para achar a cliente: no Gmail, pontos e o "+alguma-coisa" não mudam a caixa de entrada
 * (ana.paula+loja@gmail.com e anapaula@gmail.com são a mesma conta). Nos outros provedores, só minúsculas.
 */
export function emailCanonico(v) {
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
export async function chaveDoEmail(ctx, email) {
  return chaveDe(ctx, emailCanonico(email));
}

/** Chave da versão anterior (sem a forma canônica do Gmail): só para achar índices gravados antes da mudança. */
async function chaveAntiga(ctx, email) {
  return chaveDe(ctx, normalizarEmail(email));
}

/** Limpa e confere o perfil. Campos vazios ficam vazios; campos errados viram erro em português. */
export function limparPerfil(d, { exigirTudo = false } = {}) {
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

export async function lerPerfil(ctx, clienteId) {
  if (!ID.test(String(clienteId))) throw new ErroNegocio('parametro_invalido', 'Cliente inválida.');
  const s = await ctx.db.doc(`clientes_privado/${clienteId}`).get();
  return limparPerfil(s.exists ? s.data() : {});
}

/**
 * Grava o perfil e mantém o índice de login em dia (tira o e-mail antigo, põe o novo).
 * Recusa um e-mail que já pertence a outra cliente.
 */
export async function salvarPerfil(ctx, clienteId, dados, { exigirTudo = false } = {}) {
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
export async function apagarCliente(ctx, clienteId) {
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
export async function juntarClientes(ctx, deId, paraId) {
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
export async function possiveisDuplicadas(ctx) {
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
export async function acharLogin(ctx, email) {
  if (!emailValido(email)) return null;
  for (const chave of [await chaveDoEmail(ctx, email), await chaveAntiga(ctx, email)]) {
    const s = await ctx.db.doc(`clientes_login/${chave}`).get();
    if (s.exists && s.data().clienteId) return { clienteId: s.data().clienteId, chave };
  }
  return null;
}

/** Id da cliente dona deste e-mail (ou null). */
export async function clientePorEmail(ctx, email) {
  const r = await acharLogin(ctx, email);
  return r ? r.clienteId : null;
}

/* ───────────────────────────── importação da planilha ───────────────────────────── */

/** Uma linha da planilha (nome;instagram;cpf;telefone;email;cep;rua;numero;complemento;bairro;cidade;estado) já limpa. */
export function linhaDaPlanilha(l) {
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
export async function processarImportacao(ctx) {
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
