/**
 * Delas pra Elas — clientes.js
 * As clientes: perfil cifrado (e-mail, CPF, endereço), importação da planilha e a área da cliente.
 *
 * Arquivo gerado por "npm run colar" (o texto de verdade fica nas pastas src/, app/ e site/ do projeto).
 * Cole o arquivo INTEIRO, num arquivo com o nome clientes.js no editor do Cloudflare. Não precisa mudar nada nele.
 *
 * Dentro, nesta ordem: perfis.js.
 * Cada bloco é um arquivo de src/ (o mesmo código, com os comentários); o que um arquivo exporta, o bloco entrega
 * no "return" do fim; o que um arquivo importa, o bloco pega do bloco de origem no começo.
 */
import { cripto_js, dados_js, util_js } from './base.js';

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

/** Chave do índice de login para um e-mail (HMAC com chave só para isso). */
async function chaveDoEmail(ctx, email) {
  const k = await chaveDerivada(ctx.segredo, 'indice-email-cliente');
  return (await assinar(k, normalizarEmail(email))).slice(0, 43);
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
  const chaveVelha = atual.email && atual.email !== novo.email ? await chaveDoEmail(ctx, atual.email) : null;
  await ctx.db.runTransaction(async (tx) => {
    if (chaveNova) {
      const s = await tx.get(ctx.db.doc(`clientes_login/${chaveNova}`));
      if (s.exists && s.data().clienteId !== clienteId) throw new ErroNegocio('email_em_uso', 'Esse e-mail já está no cadastro de outra cliente.');
      tx.set(ctx.db.doc(`clientes_login/${chaveNova}`), { clienteId });
    }
    if (chaveVelha) tx.delete(ctx.db.doc(`clientes_login/${chaveVelha}`));
    tx.set(ctx.db.doc(`clientes_privado/${clienteId}`), novo);
  });
  return novo;
}

/** Cliente dona deste e-mail (ou null). */
async function clientePorEmail(ctx, email) {
  if (!emailValido(email)) return null;
  const s = await ctx.db.doc(`clientes_login/${await chaveDoEmail(ctx, email)}`).get();
  return s.exists ? s.data().clienteId : null;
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

return { normalizarEmail, emailValido, chaveDoEmail, limparPerfil, lerPerfil, salvarPerfil, clientePorEmail, linhaDaPlanilha, processarImportacao };
})();
