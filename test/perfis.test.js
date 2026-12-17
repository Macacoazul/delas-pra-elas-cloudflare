/** Perfil das clientes (cifrado), índice de login por e-mail e importação da planilha. */
import test from 'node:test';
import assert from 'node:assert/strict';
import * as Perfis from '../src/perfis.js';
import { ErroNegocio } from '../src/dados.js';
import { criarAmbiente } from './helpers/ambiente.js';

const LINHA = { nome: 'Ana Paula Souza', instagram: '@anap', cpf: '111.444.777-35', telefone: '(47) 99999-0000', email: 'Ana@Exemplo.com ', cep: '88345-506', rua: 'Rua Estocolmo', numero: '309', complemento: '', bairro: 'Santa Regina', cidade: 'Camboriú', estado: 'sc' };

async function comAmbiente(fn) {
  const env = await criarAmbiente();
  try {
    await fn(env);
  } finally {
    await env.parar();
  }
}

test('linha da planilha: limpa CPF, e-mail, CEP, UF e @ do instagram; CPF inválido fica vazio', () => {
  const l = Perfis.linhaDaPlanilha(LINHA);
  assert.equal(l.instagram, 'anap');
  assert.equal(l.whatsapp, '47999990000');
  assert.deepEqual(l.perfil, { email: 'ana@exemplo.com', cpf: '11144477735', endereco: { cep: '88345506', rua: 'Rua Estocolmo', numero: '309', complemento: '', bairro: 'Santa Regina', cidade: 'Camboriú', uf: 'SC' } });
  assert.equal(Perfis.linhaDaPlanilha({ ...LINHA, cpf: '123', email: 'nada' }).perfil.cpf, '');
  assert.equal(Perfis.linhaDaPlanilha({ ...LINHA, cpf: '123', email: 'nada' }).perfil.email, '');
  assert.equal(Perfis.linhaDaPlanilha({ ...LINHA, cep: '12' }).perfil.endereco.cep, '', 'endereço quebrado não derruba a linha');
  assert.equal(Perfis.linhaDaPlanilha({ nome: '  ' }), null);
});

test('importação: cria fichas, reaproveita cliente com o mesmo nome, cifra o perfil, indexa o e-mail e apaga a linha crua', () => comAmbiente(async (env) => {
  env.db.gravar('clientes/c1', { nome: 'ana paula souza', whatsapp: '', preExistente: false, criadaEm: '2026-10-01' });
  env.db.gravar('importacao/l1', LINHA);
  env.db.gravar('importacao/l2', { ...LINHA, nome: 'Bia Lima', cpf: '', email: 'bia@exemplo.com' });
  env.db.gravar('importacao/l3', { ...LINHA, nome: 'Carla', email: 'ANA@exemplo.com' }); // e-mail repetido
  const r = await Perfis.processarImportacao(env.ctx);
  assert.equal(r.importadas, 2);
  assert.equal(r.atualizadas, 1);
  assert.equal(r.restantes, 0);
  assert.match(r.avisos.join(), /Carla: e-mail repetido/);
  assert.ok(!env.db.ler('importacao/l1'), 'linha crua apagada');
  assert.equal(env.db.ler('clientes/c1').whatsapp, '47999990000', 'completa o que faltava na ficha existente');
  assert.equal((await Perfis.lerPerfil(env.ctx, 'c1')).cpf, '11144477735');
  assert.equal(await Perfis.clientePorEmail(env.ctx, ' ANA@exemplo.com'), 'c1');
  assert.equal(await Perfis.clientePorEmail(env.ctx, 'ninguem@exemplo.com'), null);
}));

test('perfil: troca de e-mail move o índice; e-mail de outra cliente é recusado; dados inválidos viram erro claro', () => comAmbiente(async (env) => {
  env.db.gravar('clientes/c1', { nome: 'Ana', whatsapp: '', preExistente: true, criadaEm: '2026-10-01' });
  env.db.gravar('clientes/c2', { nome: 'Bia', whatsapp: '', preExistente: true, criadaEm: '2026-10-01' });
  await Perfis.salvarPerfil(env.ctx, 'c1', { email: 'ana@x.com' });
  await Perfis.salvarPerfil(env.ctx, 'c1', { email: 'ana2@x.com' });
  assert.equal(await Perfis.clientePorEmail(env.ctx, 'ana@x.com'), null);
  assert.equal(await Perfis.clientePorEmail(env.ctx, 'ana2@x.com'), 'c1');
  await assert.rejects(Perfis.salvarPerfil(env.ctx, 'c2', { email: 'ANA2@x.com' }), (e) => e instanceof ErroNegocio && e.codigo === 'email_em_uso');
  await assert.rejects(Perfis.salvarPerfil(env.ctx, 'c2', { cpf: '12345678900' }), (e) => e.codigo === 'cpf_invalido');
  await assert.rejects(Perfis.salvarPerfil(env.ctx, 'c2', { email: 'a@b' }), (e) => e.codigo === 'email_invalido');
  await assert.rejects(Perfis.salvarPerfil(env.ctx, 'c2', {}, { exigirTudo: true }), (e) => e.codigo === 'perfil_incompleto');
  await assert.rejects(Perfis.salvarPerfil(env.ctx, 'nao-existe', {}), (e) => e.codigo === 'nao_existe');
}));

test('no banco D1 o perfil fica cifrado (a coleção clientes_privado é privada)', async () => {
  const { criarBancoDeTeste } = await import('./helpers/d1-sqlite.js');
  const t = await criarBancoDeTeste();
  await t.banco.doc('clientes_privado/c1').set({ email: 'ana@exemplo.com', cpf: '11144477735', endereco: { rua: 'Rua das Flores' } });
  const bruto = t.bruto('clientes_privado/c1');
  assert.match(bruto, /^v1\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/);
  assert.doesNotMatch(bruto, /ana@|11144477735|Flores/);
  assert.equal((await t.banco.doc('clientes_privado/c1').get()).data().cpf, '11144477735');
});
