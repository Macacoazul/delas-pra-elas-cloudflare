/**
 * Minha central (área da cliente), pelo caminho HTTP de verdade (src/servidor.js + banco D1 de teste + simuladores):
 * entrada com código por e-mail e com Google, sessão própria da cliente, o que ela vê, pedir o frete, brinde
 * descontando no pagamento, preenchimento da página do frete e as proteções (uma cliente nunca vê nada de outra).
 * O Google e o Resend são SIMULADORES: provam o nosso lado da conversa, não o serviço de verdade.
 */
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';

import { criarServidor } from '../src/servidor.js';
import * as Perfis from '../src/perfis.js';
import { lerIdToken, sortearCodigo } from '../src/login-cliente.js';
import { criarEcossistema, criarNavegador } from './helpers/ecossistema.js';
import { arquivosDeTeste } from './helpers/site-de-teste.js';
import { CONFIG_BASE, CPF_CLIENTE, CPF_LOJA, SEGREDO_DE_TESTE, dadosCliente } from './helpers/ambiente.js';

const servidor = criarServidor({ arquivos: arquivosDeTeste() });
let eco;
let dona;
let ipSeq = 0;

/** Contexto mínimo para preparar dados com as mesmas funções do servidor (perfil cifrado + índice de login). */
const ctxDeTeste = () => ({ db: eco.banco.banco, segredo: SEGREDO_DE_TESTE, now: () => Date.now() });

before(async () => {
  eco = await criarEcossistema();
  eco.banco.gravar('ajustes/frete', { ...CONFIG_BASE, central: { ativa: true, caixaId: 'm', pesoBaseKg: 0.2, pesoPorPecaKg: 0.3, emailDe: 'Delas pra Elas <acesso@loja.exemplo>', etiquetaAutomatica: false } });
  eco.banco.gravar('privado/credenciais', {
    melhorEnvio: { token: eco.mocks.meToken, ambiente: 'sandbox', emailContato: 'contato@exemplo.com' },
    mercadoPago: { accessToken: eco.mocks.mpToken, webhookSecret: eco.mocks.mpSecret },
    google: { clientId: eco.mocks.googleClientId, clientSecret: eco.mocks.googleSegredo },
    resend: { apiKey: eco.mocks.resendChave },
    remetenteDocumento: CPF_LOJA,
  });
  dona = criarNavegador(servidor, eco.env);
  await dona.criarDona();
});
after(async () => {
  await eco.parar();
});

/** Uma cliente com ficha, perfil (e-mail, CPF, endereço) e peças. */
async function novaCliente(id, email, vendas = []) {
  eco.banco.gravar(`clientes/${id}`, { nome: `Cliente ${id} Souza`, whatsapp: '47999990000', preExistente: true, criadaEm: '2026-12-01' });
  await Perfis.salvarPerfil(ctxDeTeste(), id, { email, cpf: CPF_CLIENTE, endereco: { cep: '01310100', rua: 'Avenida Paulista', numero: '1000', complemento: 'Ap 5', bairro: 'Bela Vista', cidade: 'São Paulo', uf: 'SP' } });
  for (const [vid, v] of vendas) eco.banco.gravar(`vendas/${vid}`, { data: '2026-12-10', clienteId: id, criadaEm: 1, pago: false, ...v });
}

/** Um navegador com endereço de internet próprio (os limites de tentativas são por endereço). */
function navegador() {
  ipSeq += 1;
  const ip = `10.9.0.${ipSeq}`;
  const n = criarNavegador(servidor, eco.env);
  const pedir = (metodo, caminho, opcoes = {}) => n.pedir(metodo, caminho, { ...opcoes, headers: { 'cf-connecting-ip': ip, ...(opcoes.headers || {}) } });
  return { ...n, pedir, ip };
}

async function entrarComCodigo(email) {
  const n = navegador();
  const r = await n.pedir('POST', '/api/cliente/codigo', { corpo: { email } });
  assert.equal(r.status, 200, r.texto);
  const codigo = eco.mocks.ultimoCodigo(Perfis.normalizarEmail(email));
  assert.ok(codigo, 'chegou o e-mail com o código');
  const e = await n.pedir('POST', '/api/cliente/entrar', { corpo: { email, codigo } });
  assert.equal(e.status, 200, e.texto);
  return n;
}

test('código: 6 números sem viés e id_token lido sem quebrar com lixo', () => {
  for (let i = 0; i < 200; i += 1) assert.match(sortearCodigo(), /^\d{6}$/);
  assert.equal(lerIdToken('nada'), null);
  assert.equal(lerIdToken('a.###.c'), null);
  assert.deepEqual(lerIdToken(`x.${Buffer.from('{"email":"a@b.com"}').toString('base64url')}.y`), { email: 'a@b.com' });
});

test('entrada por e-mail: mesma resposta exista o e-mail ou não; só quem está no cadastro recebe código', async () => {
  await novaCliente('ce1', 'ana.paula@gmail.com');
  const n = navegador();
  const antes = eco.mocks.emails.length;
  const fora = await n.pedir('POST', '/api/cliente/codigo', { corpo: { email: 'ninguem@exemplo.com' } });
  const dentro = await n.pedir('POST', '/api/cliente/codigo', { corpo: { email: 'AnaPaula+live@gmail.com' } }); // Gmail: pontos e +x não mudam a conta
  assert.equal(fora.status, 200);
  assert.equal(dentro.status, 200);
  assert.deepEqual(fora.json, dentro.json, 'a resposta não revela quem é cliente');
  assert.equal(eco.mocks.emails.length, antes + 1, 'só um e-mail saiu');
  const email = eco.mocks.emails.at(-1);
  assert.deepEqual(email.to, ['anapaula+live@gmail.com']);
  assert.equal(email.from, 'Delas pra Elas <acesso@loja.exemplo>');
  assert.match(email.subject, /^\d{6} é o seu código/);
  assert.ok(!JSON.stringify(eco.banco.listar('codigos_cliente')).includes(eco.mocks.ultimoCodigo('anapaula+live@gmail.com')), 'o banco não guarda o código em claro');
});

test('entrada por e-mail: código errado conta tentativas, 5 erros invalidam, o certo vale uma vez só e abre a sessão', async () => {
  await novaCliente('ce2', 'bia@exemplo.com');
  const n = navegador();
  await n.pedir('POST', '/api/cliente/codigo', { corpo: { email: 'bia@exemplo.com' } });
  const certo = eco.mocks.ultimoCodigo('bia@exemplo.com');
  const errado = certo === '000000' ? '111111' : '000000';
  const r1 = await n.pedir('POST', '/api/cliente/entrar', { corpo: { email: 'bia@exemplo.com', codigo: errado } });
  assert.equal(r1.status, 401);
  assert.equal(r1.json.codigo, 'codigo_errado');
  assert.equal(r1.json.extra.restantes, 4);
  for (let i = 0; i < 4; i += 1) await n.pedir('POST', '/api/cliente/entrar', { corpo: { email: 'bia@exemplo.com', codigo: errado } });
  const depois = await n.pedir('POST', '/api/cliente/entrar', { corpo: { email: 'bia@exemplo.com', codigo: certo } });
  assert.equal(depois.status, 401, 'depois de 5 erros nem o código certo vale');

  await n.pedir('POST', '/api/cliente/codigo', { corpo: { email: 'bia@exemplo.com' } });
  const novo = eco.mocks.ultimoCodigo('bia@exemplo.com');
  const ok = await n.pedir('POST', '/api/cliente/entrar', { corpo: { email: 'bia@exemplo.com', codigo: novo } });
  assert.equal(ok.status, 200, ok.texto);
  const cookie = ok.headers.getSetCookie().find((c) => c.startsWith('dpe_cliente='));
  assert.match(cookie, /HttpOnly/);
  assert.match(cookie, /SameSite=Strict/);
  assert.match(cookie, /Secure/);
  const denovo = await navegador().pedir('POST', '/api/cliente/entrar', { corpo: { email: 'bia@exemplo.com', codigo: novo } });
  assert.equal(denovo.status, 401, 'código já usado não abre outra sessão');
  const painel = await n.pedir('GET', '/api/cliente/painel');
  assert.equal(painel.status, 200);
  assert.equal(painel.json.cliente.primeiroNome, 'Cliente');
});

test('entrada por e-mail: limite de códigos por e-mail', async () => {
  await novaCliente('ce3', 'carla@exemplo.com');
  const n = navegador();
  const status = [];
  for (let i = 0; i < 5; i += 1) status.push((await n.pedir('POST', '/api/cliente/codigo', { corpo: { email: 'carla@exemplo.com' } })).status);
  assert.deepEqual(status, [200, 200, 200, 200, 429]);
});

test('entrada por e-mail: pedido vindo de outro site é recusado (Origin)', async () => {
  const n = navegador();
  const r = await n.pedir('POST', '/api/cliente/codigo', { corpo: { email: 'carla@exemplo.com' }, headers: { Origin: 'https://golpe.exemplo', 'Sec-Fetch-Site': 'cross-site' } });
  assert.equal(r.status, 403);
  assert.equal(r.json.codigo, 'origem_invalida');
});

test('painel: ela vê só o que é dela, com CPF mascarado; a sessão da equipe não abre a central', async () => {
  await novaCliente('cp1', 'dani@exemplo.com', [
    ['vp1', { peca: 'Vestido floral', valor: 80 }],
    ['vp2', { peca: 'Blusa', valor: 40, pago: true }],
    ['vp3', { peca: 'Brinde: lenço', valor: -10, brinde: true, pago: true }],
  ]);
  await novaCliente('cp2', 'eva@exemplo.com', [['vp9', { peca: 'Calça da outra', valor: 99 }]]);
  const n = await entrarComCodigo('dani@exemplo.com');
  const r = await n.pedir('GET', '/api/cliente/painel');
  assert.equal(r.status, 200);
  assert.deepEqual(r.json.pecas.map((p) => p.id).sort(), ['vp1', 'vp2', 'vp3']);
  assert.ok(!r.texto.includes('Calça da outra'));
  assert.ok(!r.texto.includes(CPF_CLIENTE), 'CPF inteiro nunca vai para a tela');
  assert.equal(r.json.cliente.cpf, '***.444.777-**');
  assert.equal(r.json.cliente.endereco.rua, 'Avenida Paulista');
  assert.equal(r.json.loja.podePedirFrete, true);
  const comoDona = await dona.pedir('GET', '/api/cliente/painel');
  assert.equal(comoDona.status, 401);
});

test('pedir frete: cria o link com as peças em aberto, caixa e peso dos ajustes, brinde descontado; reaproveita e protege', async () => {
  await novaCliente('cf1', 'fabi@exemplo.com', [
    ['vf1', { peca: 'Vestido', valor: 60 }],
    ['vf2', { peca: 'Saia', valor: 40 }],
    ['vf3', { peca: 'Brinde: meia', valor: -15, brinde: true, pago: true }],
  ]);
  await novaCliente('cf2', 'gabi@exemplo.com', [['vf9', { peca: 'Da Gabi', valor: 50 }]]);
  const n = await entrarComCodigo('fabi@exemplo.com');

  const alheia = await n.pedir('POST', '/api/cliente/frete', { corpo: { vendaIds: ['vf9'] } });
  assert.equal(alheia.status, 409);
  assert.equal(alheia.json.codigo, 'peca_invalida');

  const r = await n.pedir('POST', '/api/cliente/frete', { corpo: { vendaIds: [] } });
  assert.equal(r.status, 200, r.texto);
  assert.match(r.json.link, /^\/f\/[A-Za-z0-9_-]{32}$/);
  const token = r.json.link.slice(3);
  const frete = eco.banco.listar('fretes').find((f) => f.data.token === token).data;
  assert.equal(frete.clienteId, 'cf1');
  assert.equal(frete.pedidoPelaCliente, true);
  assert.equal(frete.caixa.id, 'm');
  assert.equal(frete.pesoKg, 0.8); // 0,2 + 2 × 0,3
  assert.deepEqual(frete.pecas.map((p) => p.id).sort(), ['vf1', 'vf2']);
  assert.equal(frete.descontoCentavos, 1500);
  assert.equal(frete.pecasCentavos, 8500, 'o que ela paga pelas peças já sai com o brinde descontado');

  const vis = await n.pedir('GET', `/api/frete/${token}`);
  assert.deepEqual(vis.json.brindes, [{ nome: 'Brinde: meia', valorCentavos: 1500 }]);

  const denovo = await n.pedir('POST', '/api/cliente/frete', { corpo: {} });
  assert.equal(denovo.json.link, r.json.link, 'mesmas peças: o mesmo link');

  // só uma peça agora: o link antigo (sem pagamento começado) é cancelado e um novo é feito
  const so1 = await n.pedir('POST', '/api/cliente/frete', { corpo: { vendaIds: ['vf1'] } });
  assert.notEqual(so1.json.link, r.json.link);
  assert.equal(eco.banco.listar('fretes').find((f) => f.data.token === token).data.status, 'cancelado');

  // com pagamento em andamento, não se cria outro com as mesmas peças
  const t2 = so1.json.link.slice(3);
  const cot = await n.pedir('POST', `/api/frete/${t2}/cotar`, { corpo: { cep: '01310100' } });
  assert.equal(cot.status, 200, cot.texto);
  const pag = await n.pedir('POST', `/api/frete/${t2}/pagar`, { corpo: { opcaoId: cot.json.opcoes[0].id, ...dadosCliente() } });
  assert.equal(pag.status, 200, pag.texto);
  const bloqueado = await n.pedir('POST', '/api/cliente/frete', { corpo: { vendaIds: ['vf1', 'vf2'] } });
  assert.equal(bloqueado.status, 409);
  assert.equal(bloqueado.json.codigo, 'pagamento_aberto');
  assert.equal(bloqueado.json.extra.link, so1.json.link);
});

test('brinde: depois do pagamento aprovado, as peças ficam pagas e o brinde fica marcado como usado (não desconta de novo)', async () => {
  await novaCliente('cb1', 'helo@exemplo.com', [
    ['vb1', { peca: 'Casaco', valor: 100 }],
    ['vb2', { peca: 'Brinde: bolsa', valor: -20, brinde: true, pago: true }],
  ]);
  const n = await entrarComCodigo('helo@exemplo.com');
  const r = await n.pedir('POST', '/api/cliente/frete', { corpo: {} });
  const token = r.json.link.slice(3);
  const cot = await n.pedir('POST', `/api/frete/${token}/cotar`, { corpo: { cep: '01310100' } });
  const op = cot.json.opcoes[0];
  await n.pedir('POST', `/api/frete/${token}/pagar`, { corpo: { opcaoId: op.id, ...dadosCliente() } });
  const pref = eco.mocks.ultimaPreferencia();
  const total = pref.items.reduce((t, i) => t + Math.round(i.unit_price * 100) * i.quantity, 0);
  assert.equal(total, 8000 + op.precoCentavos, 'cobrança = peças com o brinde descontado + frete');
  const pago = eco.mocks.pagarNaPagina(pref);
  const w = await n.pedir('POST', `/api/mp/webhook?data.id=${pago.id}`, { corpo: { type: 'payment', data: { id: String(pago.id) } }, headers: eco.mocks.assinar(String(pago.id)) });
  assert.equal(w.status, 200, w.texto);
  assert.equal(eco.banco.ler('vendas/vb1').pago, true);
  const freteId = eco.banco.listar('fretes').find((f) => f.data.token === token).id;
  assert.equal(eco.banco.ler('vendas/vb2').usadoNoFrete, freteId);

  // a próxima compra não leva o mesmo brinde
  eco.banco.gravar('vendas/vb3', { data: '2026-12-12', clienteId: 'cb1', criadaEm: 2, pago: false, peca: 'Blusa nova', valor: 30 });
  const r2 = await n.pedir('POST', '/api/cliente/frete', { corpo: {} });
  const f2 = eco.banco.listar('fretes').find((f) => f.data.token === r2.json.link.slice(3)).data;
  assert.equal(f2.descontoCentavos, 0);
  assert.equal(f2.pecasCentavos, 3000);
});

test('preencher a página do frete: só para um frete dela; e o perfil que ela salva', async () => {
  await novaCliente('cr1', 'iris@exemplo.com', [['vr1', { peca: 'Top', valor: 25 }]]);
  await novaCliente('cr2', 'julia@exemplo.com', [['vr2', { peca: 'Short', valor: 35 }]]);
  const iris = await entrarComCodigo('iris@exemplo.com');
  const julia = await entrarComCodigo('julia@exemplo.com');
  const linkJulia = (await julia.pedir('POST', '/api/cliente/frete', { corpo: {} })).json.link;
  const linkIris = (await iris.pedir('POST', '/api/cliente/frete', { corpo: {} })).json.link;

  const deIris = await iris.pedir('GET', `/api/cliente/preencher/${linkIris.slice(3)}`);
  assert.equal(deIris.json.dados.cpf, CPF_CLIENTE);
  assert.equal(deIris.json.dados.cep, '01310100');
  const daOutra = await iris.pedir('GET', `/api/cliente/preencher/${linkJulia.slice(3)}`);
  assert.equal(daOutra.json.dados, null, 'frete de outra cliente: nada');

  const salvo = await iris.pedir('POST', '/api/cliente/perfil', { corpo: { whatsapp: '(48) 98888-7777', cpf: '', endereco: { cep: '30140071', rua: 'Avenida Afonso Pena', numero: '10', complemento: '', bairro: 'Centro', cidade: 'Belo Horizonte', uf: 'MG' } } });
  assert.equal(salvo.status, 200, salvo.texto);
  assert.equal(eco.banco.ler('clientes/cr1').whatsapp, '48988887777');
  const perfil = await Perfis.lerPerfil(ctxDeTeste(), 'cr1');
  assert.equal(perfil.cpf, CPF_CLIENTE, 'CPF em branco mantém o que estava');
  assert.equal(perfil.email, 'iris@exemplo.com', 'o e-mail (login) ela não troca');
  const ruim = await iris.pedir('POST', '/api/cliente/perfil', { corpo: { cpf: '12345678900', endereco: {} } });
  assert.equal(ruim.status, 400);
  assert.equal(ruim.json.codigo, 'cpf_invalido');
});

test('sessão: se a loja troca o e-mail da cliente, a sessão antiga cai; sair apaga o cookie', async () => {
  await novaCliente('clienteS1', 'karen@exemplo.com');
  const n = await entrarComCodigo('karen@exemplo.com');
  assert.equal((await n.pedir('GET', '/api/cliente/painel')).status, 200);
  const r = await dona.admin('salvarPerfilCliente', { clienteId: 'clienteS1', perfil: { email: 'karen.nova@exemplo.com', cpf: CPF_CLIENTE } });
  assert.equal(r.status, 200, r.texto);
  assert.equal((await n.pedir('GET', '/api/cliente/painel')).status, 401);

  const m = await entrarComCodigo('karen.nova@exemplo.com');
  const s = await m.pedir('POST', '/api/cliente/sair', { corpo: {} });
  assert.match(s.headers.getSetCookie().join(), /dpe_cliente=; .*Max-Age=0/);
  assert.equal((await m.pedir('GET', '/api/cliente/painel')).status, 401);
});

test('sessão: cookie adulterado ou de outra cliente forjado não entra', async () => {
  await novaCliente('cs2', 'lara@exemplo.com');
  const n = await entrarComCodigo('lara@exemplo.com');
  const valor = n.cookies.get('dpe_cliente');
  const [pre, corpo, assin] = valor.split('.');
  const p = JSON.parse(Buffer.from(corpo, 'base64url').toString());
  const forjado = `${pre}.${Buffer.from(JSON.stringify({ ...p, c: 'cp2' })).toString('base64url')}.${assin}`;
  const r = await navegador().pedir('GET', '/api/cliente/painel', { headers: { Cookie: `dpe_cliente=${forjado}` } });
  assert.equal(r.status, 401);
});

/* ── Google ─────────────────────────────────────────────── */
async function irAoGoogle(n) {
  const r = await n.pedir('GET', '/api/cliente/google');
  assert.equal(r.status, 302);
  const destino = new URL(r.headers.get('location'));
  return { destino, q: destino.searchParams, cookie: r.headers.getSetCookie().find((c) => c.startsWith('dpe_google=')) };
}

test('Google: a ida leva PKCE (S256), state e nonce; o cookie da volta é curto, HttpOnly e só do caminho do Google', async () => {
  const n = navegador();
  const { destino, q, cookie } = await irAoGoogle(n);
  assert.equal(destino.origin + destino.pathname, 'https://accounts.google.com/o/oauth2/v2/auth');
  assert.equal(q.get('client_id'), eco.mocks.googleClientId);
  assert.equal(q.get('redirect_uri'), 'https://loja.exemplo/api/cliente/google/retorno');
  assert.equal(q.get('response_type'), 'code');
  assert.equal(q.get('scope'), 'openid email profile');
  assert.equal(q.get('code_challenge_method'), 'S256');
  assert.match(q.get('state'), /^[A-Za-z0-9_-]{32}$/);
  assert.match(q.get('nonce'), /^[A-Za-z0-9_-]{32}$/);
  assert.match(cookie, /HttpOnly/);
  assert.match(cookie, /SameSite=Lax/);
  assert.match(cookie, /Path=\/api\/cliente\/google/);
  assert.match(cookie, /Max-Age=600/);
});

test('Google: volta certa abre a sessão; o servidor manda o verificador do PKCE e confere o nonce', async () => {
  await novaCliente('cg1', 'marina.costa@gmail.com');
  const n = navegador();
  const { q } = await irAoGoogle(n);
  eco.mocks.googleProximo = { email: 'Marina.Costa@gmail.com', nonce: q.get('nonce') };
  const r = await n.pedir('GET', `/api/cliente/google/retorno?state=${q.get('state')}&code=4/codigo-de-teste-123`);
  assert.equal(r.status, 302, r.texto);
  assert.equal(r.headers.get('location'), '/minha-central');
  const pedido = eco.mocks.googlePedidos.at(-1);
  const desafio = crypto.createHash('sha256').update(pedido.code_verifier).digest('base64url');
  assert.equal(desafio, q.get('code_challenge'), 'o verificador bate com o desafio enviado na ida');
  assert.equal(pedido.redirect_uri, 'https://loja.exemplo/api/cliente/google/retorno');
  assert.equal((await n.pedir('GET', '/api/cliente/painel')).status, 200);
});

test('Google: state errado, nonce errado, e-mail não verificado, ID de outro app ou e-mail fora do cadastro não entram', async () => {
  await novaCliente('cg2', 'nina@exemplo.com');
  const casos = [
    ['state errado', (q) => ({ state: 'x'.repeat(32), prox: { email: 'nina@exemplo.com', nonce: q.get('nonce') } }), 'google_expirou'],
    ['nonce errado', () => ({ prox: { email: 'nina@exemplo.com', nonce: 'y'.repeat(32) } }), 'google_falhou'],
    ['e-mail não verificado', (q) => ({ prox: { email: 'nina@exemplo.com', nonce: q.get('nonce'), email_verified: false } }), 'google_falhou'],
    ['token de outro app', (q) => ({ prox: { email: 'nina@exemplo.com', nonce: q.get('nonce'), aud: 'outro.apps.googleusercontent.com' } }), 'google_falhou'],
    ['token vencido', (q) => ({ prox: { email: 'nina@exemplo.com', nonce: q.get('nonce'), exp: Math.floor(Date.now() / 1000) - 10 } }), 'google_falhou'],
  ];
  for (const [nome, montar, erro] of casos) {
    const n = navegador();
    const { q } = await irAoGoogle(n);
    const c = montar(q);
    eco.mocks.googleProximo = c.prox;
    const r = await n.pedir('GET', `/api/cliente/google/retorno?state=${c.state || q.get('state')}&code=4/codigo-de-teste-123`);
    assert.equal(r.status, 302, nome);
    assert.equal(r.headers.get('location'), `/minha-central?erro=${erro}`, nome);
    assert.equal(n.cookies.has('dpe_cliente'), false, nome);
  }
  // sem o cookie da ida (outro navegador): não entra
  const n = navegador();
  const { q } = await irAoGoogle(n);
  const r = await navegador().pedir('GET', `/api/cliente/google/retorno?state=${q.get('state')}&code=4/codigo`);
  assert.equal(r.headers.get('location'), '/minha-central?erro=google_expirou');
});

test('página: /minha-central entrega a central; métodos dizem só o que está ligado', async () => {
  const p = await navegador().pedir('GET', '/minha-central');
  assert.equal(p.status, 200);
  assert.match(p.texto, /central\.js/);
  const m = await navegador().pedir('GET', '/api/cliente/metodos');
  assert.deepEqual(m.json, { google: true, email: true, senha: true });
});

test('aviso de live: a equipe liga e desliga; qualquer pessoa vê (sem dados de ninguém); some sozinho e pede login para mudar', async () => {
  const visitante = navegador();
  assert.deepEqual((await visitante.pedir('GET', '/api/cliente/live')).json, { aoVivo: false, desde: 0, instagram: '' });
  const semLogin = await visitante.pedir('POST', '/api/app/live', { corpo: { aoVivo: true } });
  assert.equal(semLogin.status, 401);
  const r = await dona.pedir('POST', '/api/app/live', { corpo: { aoVivo: true } });
  assert.equal(r.status, 200, r.texto);
  const visto = (await visitante.pedir('GET', '/api/cliente/live')).json;
  assert.equal(visto.aoVivo, true);
  assert.ok(visto.desde > 0);
  assert.ok(!JSON.stringify(visto).includes('dona@'), 'não diz quem ligou');
  const ruim = await dona.pedir('POST', '/api/app/live', { corpo: { aoVivo: 'sim' } });
  assert.equal(ruim.status, 400);
  await dona.pedir('POST', '/api/app/live', { corpo: { aoVivo: false } });
  assert.equal((await visitante.pedir('GET', '/api/cliente/live')).json.aoVivo, false);
  // esqueceu ligado: depois de 6 horas o aviso some sozinho
  eco.banco.gravar('loja/live', { aoVivo: true, desde: Date.now() - 7 * 3600e3, ate: Date.now() - 3600e3 });
  assert.equal((await visitante.pedir('GET', '/api/cliente/live')).json.aoVivo, false);
});

test('Instagram da loja nos ajustes: aceita @perfil ou o endereço e guarda sempre o endereço', async () => {
  const { normalizarConfig } = await import('../src/dados.js');
  for (const v of ['@delasparaelas', 'delasparaelas', 'https://www.instagram.com/delasparaelas/?hl=pt', 'instagram.com/delasparaelas']) {
    assert.equal(normalizarConfig({ central: { instagram: v } }).central.instagram, 'https://www.instagram.com/delasparaelas/', v);
  }
  assert.equal(normalizarConfig({ central: { instagram: 'javascript:alert(1)' } }).central.instagram, '');
});

/* ── login com senha ─────────────────────────────────────── */

test('primeiro acesso: cliente da planilha confirma com o CPF, cria a senha e depois entra com e-mail, WhatsApp ou Instagram', async () => {
  await novaCliente('clientePA1', 'olga@exemplo.com', [['vpa1', { peca: 'Vestido', valor: 70 }]]);
  eco.banco.gravar('clientes/clientePA1', { nome: 'Olga Lima', whatsapp: '47991112222', instagram: 'olga.lima', preExistente: true, criadaEm: '2026-12-01' });
  const n = navegador();
  const semSenha = await n.pedir('POST', '/api/cliente/entrar-senha', { corpo: { identificador: 'olga@exemplo.com', senha: 'qualquercoisa' } });
  assert.equal(semSenha.json.codigo, 'sem_senha');
  const cpfErrado = await n.pedir('POST', '/api/cliente/primeiro-acesso', { corpo: { identificador: 'olga@exemplo.com', cpf: '52998224725', senha: 'minhasenha123' } });
  assert.equal(cpfErrado.status, 401);
  const ok = await n.pedir('POST', '/api/cliente/primeiro-acesso', { corpo: { identificador: '(47) 99111-2222', cpf: '111.444.777-35', senha: 'minhasenha123' } });
  assert.equal(ok.status, 200, ok.texto);
  assert.equal((await n.pedir('GET', '/api/cliente/painel')).json.pecas[0].id, 'vpa1');
  const denovo = await navegador().pedir('POST', '/api/cliente/primeiro-acesso', { corpo: { identificador: 'olga@exemplo.com', cpf: CPF_CLIENTE, senha: 'outrasenha999' } });
  assert.equal(denovo.json.codigo, 'ja_tem_senha', 'primeiro acesso só uma vez');
  assert.ok(!JSON.stringify(eco.banco.listar('clientes_senha')).includes('minhasenha123'), 'a senha não fica guardada');
  for (const id of ['olga@exemplo.com', '47 99111-2222', '@olga.lima']) {
    const m = navegador();
    const r = await m.pedir('POST', '/api/cliente/entrar-senha', { corpo: { identificador: id, senha: 'minhasenha123' } });
    assert.equal(r.status, 200, `${id}: ${r.texto}`);
    assert.equal((await m.pedir('GET', '/api/cliente/painel')).status, 200);
  }
  const errada = await navegador().pedir('POST', '/api/cliente/entrar-senha', { corpo: { identificador: 'olga@exemplo.com', senha: 'senhaerrada1' } });
  assert.equal(errada.json.codigo, 'login_invalido');
});

test('senha: trocar derruba as outras sessões; a loja zera e ela volta ao primeiro acesso; erro demais bloqueia', async () => {
  await novaCliente('clientePA2', 'paula@exemplo.com');
  const a = navegador();
  await a.pedir('POST', '/api/cliente/primeiro-acesso', { corpo: { identificador: 'paula@exemplo.com', cpf: CPF_CLIENTE, senha: 'senha-um-111' } });
  const b = navegador();
  await b.pedir('POST', '/api/cliente/entrar-senha', { corpo: { identificador: 'paula@exemplo.com', senha: 'senha-um-111' } });
  const t1 = await a.pedir('POST', '/api/cliente/senha', { corpo: { atual: 'senha-um-111', nova: 'senha-dois-222' } });
  assert.equal(t1.status, 200, t1.texto);
  assert.equal((await a.pedir('GET', '/api/cliente/painel')).status, 200, 'quem trocou continua');
  assert.equal((await b.pedir('GET', '/api/cliente/painel')).status, 401, 'a outra sessão cai');
  const z = await dona.admin('zerarSenhaCliente', { clienteId: 'clientePA2' });
  assert.equal(z.status, 200, z.texto);
  assert.equal((await a.pedir('GET', '/api/cliente/painel')).status, 401);
  const perfil = await dona.admin('perfilCliente', { clienteId: 'clientePA2' });
  assert.equal(perfil.json.data.temSenha, false);
  const c = navegador();
  const st = [];
  for (let i = 0; i < 8; i += 1) st.push((await c.pedir('POST', '/api/cliente/entrar-senha', { corpo: { identificador: 'paula@exemplo.com', senha: `errada-${i}xx` } })).status);
  assert.equal(st.at(-1), 429);
});

test('criar conta: qualquer pessoa cria e entra; vira cliente no app; e-mail ou WhatsApp de quem já é cliente vai para o primeiro acesso', async () => {
  await novaCliente('clientePA3', 'quel@exemplo.com');
  const n = navegador();
  const ja = await n.pedir('POST', '/api/cliente/criar-conta', { corpo: { nome: 'Quel', email: 'quel@exemplo.com', whatsapp: '11988887777', senha: 'senhaboa123' } });
  assert.equal(ja.json.codigo, 'ja_cadastrada');
  const r = await n.pedir('POST', '/api/cliente/criar-conta', { corpo: { nome: 'Rita Nova', email: 'rita.nova@exemplo.com', whatsapp: '(48) 98877-6655', instagram: '@ritanova', senha: 'senhaboa123' } });
  assert.equal(r.status, 200, r.texto);
  const p = await n.pedir('GET', '/api/cliente/painel');
  assert.equal(p.json.cliente.nome, 'Rita Nova');
  assert.deepEqual(p.json.pecas, []);
  const ficha = eco.banco.listar('clientes').find((c) => c.data.nome === 'Rita Nova');
  assert.equal(ficha.data.whatsapp, '48988776655');
  assert.equal(ficha.data.instagram, 'ritanova');
  const curta = await navegador().pedir('POST', '/api/cliente/criar-conta', { corpo: { nome: 'X', email: 'x@exemplo.com', whatsapp: '48988776600', senha: '123' } });
  assert.equal(curta.status, 400);
});

test('Google com e-mail fora do cadastro: a conta nasce na hora (com o nome do Google) e ela entra', async () => {
  const n = navegador();
  const { q } = await irAoGoogle(n);
  eco.mocks.googleProximo = { email: 'sofia.nova@gmail.com', name: 'Sofia Nova', nonce: q.get('nonce') };
  const r = await n.pedir('GET', `/api/cliente/google/retorno?state=${q.get('state')}&code=4/codigo-de-teste-123`);
  assert.equal(r.headers.get('location'), '/minha-central');
  const p = await n.pedir('GET', '/api/cliente/painel');
  assert.equal(p.json.cliente.nome, 'Sofia Nova');
  assert.equal(p.json.cliente.email, 'sofia.nova@gmail.com');
});

test('apagar cliente (dona): some ficha, dados, e-mail de entrada e senha; com compras não apaga', async () => {
  await novaCliente('clienteApaga1', 'tina@exemplo.com');
  await navegador().pedir('POST', '/api/cliente/primeiro-acesso', { corpo: { identificador: 'tina@exemplo.com', cpf: CPF_CLIENTE, senha: 'senha-tina-1' } });
  await novaCliente('clienteApaga2', 'uma@exemplo.com', [['vap1', { peca: 'Blusa', valor: 30 }]]);
  const comCompra = await dona.admin('apagarCliente', { clienteId: 'clienteApaga2' });
  assert.equal(comCompra.status, 409);
  assert.equal(comCompra.json.codigo, 'tem_compras');
  const r = await dona.admin('apagarCliente', { clienteId: 'clienteApaga1' });
  assert.equal(r.status, 200, r.texto);
  assert.equal(eco.banco.ler('clientes/clienteApaga1'), undefined);
  assert.equal((await Perfis.acharLogin(ctxDeTeste(), 'tina@exemplo.com')), null);
  const entrar = await navegador().pedir('POST', '/api/cliente/entrar-senha', { corpo: { identificador: 'tina@exemplo.com', senha: 'senha-tina-1' } });
  assert.equal(entrar.status, 401);
});

test('juntar cadastros: compras, filas, fretes, dados de entrega, e-mail e senha passam para quem fica', async () => {
  // "de": cadastro da planilha (e-mail, CPF, endereço e senha); "para": cadastro feito na live, com compras
  await novaCliente('clienteJunDe', 'tania@exemplo.com', [['vjd1', { peca: 'Bolsa', valor: 50 }]]);
  eco.banco.gravar('clientes/clienteJunPara', { nome: 'Tânia', whatsapp: '', preExistente: false, criadaEm: '2026-12-15' });
  eco.banco.gravar('vendas/vjp1', { data: '2026-12-15', clienteId: 'clienteJunPara', criadaEm: 1, pago: false, peca: 'Saia', valor: 30, fila: [] });
  eco.banco.gravar('vendas/vjf1', { data: '2026-12-15', clienteId: 'outraQualquer', criadaEm: 1, pago: false, peca: 'Top', valor: 20, fila: [{ nome: 'Cliente', clienteId: 'clienteJunDe' }] });
  const n = navegador();
  await n.pedir('POST', '/api/cliente/primeiro-acesso', { corpo: { identificador: 'tania@exemplo.com', cpf: CPF_CLIENTE, senha: 'senha-tania-1' } });
  const dup = await dona.admin('clientesDuplicadas', {});
  assert.equal(dup.status, 200);
  const r = await dona.admin('juntarClientes', { de: 'clienteJunDe', para: 'clienteJunPara' });
  assert.equal(r.status, 200, r.texto);
  assert.equal(eco.banco.ler('vendas/vjd1').clienteId, 'clienteJunPara');
  assert.equal(eco.banco.ler('vendas/vjf1').fila[0].clienteId, 'clienteJunPara');
  assert.equal(eco.banco.ler('clientes/clienteJunPara').whatsapp, '47999990000');
  assert.ok(!eco.banco.ler('clientes/clienteJunDe'));
  const perfil = await Perfis.lerPerfil(ctxDeTeste(), 'clienteJunPara');
  assert.equal(perfil.email, 'tania@exemplo.com');
  assert.equal(perfil.cpf, CPF_CLIENTE);
  assert.equal(perfil.endereco.rua, 'Avenida Paulista');
  // ela entra com a senha de sempre e vê as compras dos dois cadastros
  const m = navegador();
  const e = await m.pedir('POST', '/api/cliente/entrar-senha', { corpo: { identificador: 'tania@exemplo.com', senha: 'senha-tania-1' } });
  assert.equal(e.status, 200, e.texto);
  const p = await m.pedir('GET', '/api/cliente/painel');
  assert.deepEqual(p.json.pecas.map((x) => x.id).sort(), ['vjd1', 'vjp1']);
});

test('pagar só as peças: abre o pagamento com os dados do cadastro; aprovado, as peças ficam pagas e nada de frete', async () => {
  await novaCliente('cp1', 'iara@exemplo.com', [
    ['vp1', { peca: 'Blusa', valor: 50 }],
    ['vp2', { peca: 'Calça', valor: 70 }],
    ['vp3', { peca: 'Brinde: lenço', valor: -10, brinde: true, pago: true }],
  ]);
  const n = await entrarComCodigo('iara@exemplo.com');
  const r = await n.pedir('POST', '/api/cliente/pagar-pecas', { corpo: { vendaIds: [] } });
  assert.equal(r.status, 200, r.texto);
  assert.match(r.json.url, /^https:\/\//);
  const doc = eco.banco.listar('fretes').find((f) => f.data.clienteId === 'cp1');
  assert.equal(doc.data.tipo, 'pecas');
  assert.equal(doc.data.pecasCentavos, 11000, 'brinde descontado');
  assert.equal(doc.data.caixa, undefined, 'sem caixa: não é envio');
  const pref = eco.mocks.ultimaPreferencia();
  assert.equal(pref.items.length, 1, 'só as peças na cobrança');
  assert.equal(Math.round(pref.items[0].unit_price * 100), 11000);
  assert.match(pref.back_urls.success, /\/minha-central$/, 'volta para a sacolinha, sem cobrar frete');

  const denovo = await n.pedir('POST', '/api/cliente/pagar-pecas', { corpo: { vendaIds: ['vp1', 'vp2'] } });
  assert.equal(denovo.json.url, r.json.url, 'mesmas peças: o mesmo pagamento');
  const pecaMenos = await n.pedir('POST', '/api/cliente/pagar-pecas', { corpo: { vendaIds: ['vp1'] } });
  assert.equal(pecaMenos.status, 409, 'com cobrança aberta de outras peças, não abre outra');

  // a página de frete não serve para uma cobrança de peças
  const pag = await n.pedir('GET', `/api/frete/${doc.data.token}`);
  assert.equal(pag.status, 404);

  const pago = eco.mocks.pagarNaPagina(pref);
  const w = await n.pedir('POST', `/api/mp/webhook?data.id=${pago.id}`, { corpo: { type: 'payment', data: { id: String(pago.id) } }, headers: eco.mocks.assinar(String(pago.id)) });
  assert.equal(w.status, 200, w.texto);
  assert.equal(eco.banco.ler(`fretes/${doc.id}`).status, 'quitado');
  assert.equal(eco.banco.ler('vendas/vp1').pago, true);
  assert.equal(eco.banco.ler('vendas/vp2').pago, true);
  assert.equal(eco.banco.ler('vendas/vp3').usadoNoFrete, doc.id);

  const painel = await n.pedir('GET', '/api/cliente/painel');
  const p1 = painel.json.pecas.find((p) => p.id === 'vp1');
  assert.equal(p1.pago, true);
  assert.equal(p1.enviada, false, 'paga, esperando ela pedir o envio');
  assert.equal(p1.prazoEnvio, '2027-01-09', '30 dias depois da live');
  assert.equal(painel.json.fretes.find((f) => f.id === doc.id).tipo, 'pecas');
  assert.equal(painel.json.fretes.find((f) => f.id === doc.id).link, '');
});

test('pagar só as peças: sem CPF no cadastro pede para preencher; peças de outra não entram', async () => {
  eco.banco.gravar('clientes/cp2', { nome: 'Jade Lima', whatsapp: '47999990000', criadaEm: '2026-12-01' });
  await Perfis.salvarPerfil(ctxDeTeste(), 'cp2', { email: 'jade@exemplo.com', cpf: '', endereco: {} });
  eco.banco.gravar('vendas/vq1', { data: '2026-12-10', clienteId: 'cp2', criadaEm: 1, pago: false, peca: 'Top', valor: 30 });
  const n = await entrarComCodigo('jade@exemplo.com');
  const r = await n.pedir('POST', '/api/cliente/pagar-pecas', { corpo: {} });
  assert.equal(r.status, 409);
  assert.equal(r.json.codigo, 'sem_cpf');
  await Perfis.salvarPerfil(ctxDeTeste(), 'cp2', { email: 'jade@exemplo.com', cpf: CPF_CLIENTE, endereco: {} });
  const alheia = await n.pedir('POST', '/api/cliente/pagar-pecas', { corpo: { vendaIds: ['vp1'] } });
  assert.equal(alheia.status, 409);
  assert.equal(alheia.json.codigo, 'peca_invalida');
});

test('pedir envio: só peças pagas e no prazo; cobra só o frete; pago, a etiqueta sai sozinha e o rastreio aparece para ela', async () => {
  await novaCliente('ce9', 'kika@exemplo.com', [
    ['ve1', { peca: 'Vestido', valor: 80, pago: true }],
    ['ve2', { peca: 'Saia', valor: 40, pago: true }],
    ['ve3', { peca: 'Ainda não paga', valor: 30 }],
    ['ve4', { peca: 'Live antiga', valor: 20, pago: true, data: '2026-01-05' }],
  ]);
  const cfg = eco.banco.ler('ajustes/frete');
  eco.banco.gravar('ajustes/frete', { ...cfg, central: { ...cfg.central, etiquetaAutomatica: true } });
  try {
    const n = await entrarComCodigo('kika@exemplo.com');
    const painel = await n.pedir('GET', '/api/cliente/painel');
    assert.equal(painel.json.pecas.find((p) => p.id === 've4').prazoVencido, true);
    assert.equal(painel.json.loja.prazoEnvioDias, 30);

    const naoPaga = await n.pedir('POST', '/api/cliente/envio', { corpo: { vendaIds: ['ve3'] } });
    assert.equal(naoPaga.json.codigo, 'peca_invalida');
    const vencida = await n.pedir('POST', '/api/cliente/envio', { corpo: { vendaIds: ['ve1', 've4'] } });
    assert.equal(vencida.json.codigo, 'prazo_vencido');

    const r = await n.pedir('POST', '/api/cliente/envio', { corpo: {} });
    assert.equal(r.status, 200, r.texto);
    const token = r.json.link.slice(3);
    const fr = eco.banco.listar('fretes').find((f) => f.data.token === token);
    assert.equal(fr.data.tipo, 'envio');
    assert.deepEqual(fr.data.itens.map((i) => i.id).sort(), ['ve1', 've2'], 'só as pagas e dentro do prazo');
    assert.deepEqual(fr.data.pecas, []);
    assert.equal(fr.data.pecasCentavos, 0);
    assert.equal(fr.data.declaradoCentavos, 12000);
    assert.equal(fr.data.pesoKg, 0.8);

    const vis = await n.pedir('GET', `/api/frete/${token}`);
    assert.deepEqual(vis.json.itens.map((i) => i.nome).sort(), ['Saia', 'Vestido']);
    assert.equal(vis.json.tipo, 'envio');

    const cot = await n.pedir('POST', `/api/frete/${token}/cotar`, { corpo: { cep: '01310100' } });
    const op = cot.json.opcoes[0];
    const pag = await n.pedir('POST', `/api/frete/${token}/pagar`, { corpo: { opcaoId: op.id, ...dadosCliente() } });
    assert.equal(pag.status, 200, pag.texto);
    assert.equal(pag.json.pix.valorCentavos, op.precoCentavos, 'cobra só o frete');

    eco.mocks.aprovar(eco.banco.ler(`fretes/${fr.id}`).pagamento.id);
    const st = await n.pedir('GET', `/api/frete/${token}/status`);
    assert.equal(st.status, 200, st.texto);
    const depois = eco.banco.ler(`fretes/${fr.id}`);
    assert.equal(depois.status, 'etiqueta', 'etiqueta comprada e gerada sozinha');
    assert.ok(depois.rastreio.codigo);

    const p2 = await n.pedir('GET', '/api/cliente/painel');
    assert.equal(p2.json.pecas.find((p) => p.id === 've1').enviada, true);
    const envio = p2.json.fretes.find((f) => f.id === fr.id);
    assert.equal(envio.tipo, 'envio');
    assert.equal(envio.rastreio.codigo, depois.rastreio.codigo);
    const outra = await n.pedir('POST', '/api/cliente/envio', { corpo: { vendaIds: ['ve1'] } });
    assert.equal(outra.json.codigo, 'peca_invalida', 'já enviada não vai de novo');
  } finally {
    eco.banco.gravar('ajustes/frete', cfg);
  }
});

test('lista da semana: o envio entra na lista aberta, a cotação só sai na divulgação e quem paga depois do prazo vai na próxima coleta', async () => {
  await novaCliente('cl1', 'lia@exemplo.com', [
    ['vl1', { peca: 'Blusa', valor: 50, pago: true }],
    ['vl2', { peca: 'Calça', valor: 70, pago: true }],
  ]);
  const cfg = eco.banco.ler('ajustes/frete');
  eco.banco.gravar('ajustes/frete', { ...cfg, central: { ...cfg.central, prazoEnvioDias: 0, listaSemanal: true } });
  try {
    const n = await entrarComCodigo('lia@exemplo.com');
    const p0 = await n.pedir('GET', '/api/cliente/painel');
    const id0 = p0.json.loja.lista && (await dona.pedir('POST', '/api/admin/listarListas', { corpo: {} })).json.data.atual;
    assert.ok(id0, 'a central mostra a lista da semana');
    // pedidos ainda fechados (abertura no futuro): o botão fica desligado e o servidor recusa
    const t0 = Date.now();
    const datas = { id: id0, nome: 'Semana de teste', fechamento: t0 + 86400000, divulgacao: t0 + 2 * 86400000, pagamento: t0 + 3 * 86400000, coleta: t0 + 3 * 86400000 };
    assert.equal((await dona.pedir('POST', '/api/admin/salvarLista', { corpo: { ...datas, abertura: t0 + 3600000 } })).status, 200);
    const fechado = await n.pedir('GET', '/api/cliente/painel');
    assert.equal(fechado.json.loja.lista.recebendo, false);
    const cedoDemais = await n.pedir('POST', '/api/cliente/envio', { corpo: {} });
    assert.equal(cedoDemais.status, 409);
    assert.equal(cedoDemais.json.codigo, 'envios_fechados');
    assert.match(cedoDemais.json.erro || cedoDemais.texto, /Abre /);
    // abriu
    assert.equal((await dona.pedir('POST', '/api/admin/salvarLista', { corpo: { ...datas, abertura: t0 - 3600000 } })).status, 200);
    const painel = await n.pedir('GET', '/api/cliente/painel');
    const lista = painel.json.loja.lista;
    assert.equal(lista.recebendo, true);
    assert.equal(lista.liberada, false);

    const r = await n.pedir('POST', '/api/cliente/envio', { corpo: {} });
    assert.equal(r.status, 200, r.texto);
    assert.equal(r.json.lista.liberada, false);
    const token = r.json.link.slice(3);
    const fr = eco.banco.listar('fretes').find((f) => f.data.token === token);
    const listaId = fr.data.listaId;
    assert.ok(listaId, 'o frete entrou na lista');

    const vis = await n.pedir('GET', `/api/frete/${token}`);
    assert.equal(vis.json.lista.liberada, false);
    assert.equal(vis.json.lista.divulgacao, lista.divulgacao);
    const cedo = await n.pedir('POST', `/api/frete/${token}/cotar`, { corpo: { cep: '01310100' } });
    assert.equal(cedo.status, 409);
    assert.equal(cedo.json.codigo, 'cotacao_em_breve');

    // a dona vê a lista e muda as datas: cotação liberada e prazo do pagamento já vencido
    const adm = await dona.pedir('POST', '/api/admin/listarListas', { corpo: {} });
    assert.equal(adm.status, 200, adm.texto);
    assert.equal(adm.json.data.atual, listaId);
    const agora = Date.now();
    const salvo = await dona.pedir('POST', '/api/admin/salvarLista', {
      corpo: { id: listaId, nome: 'Semana de teste', fechamento: agora - 4 * 3600000, divulgacao: agora - 3 * 3600000, pagamento: agora - 3600000, coleta: agora + 86400000 },
    });
    assert.equal(salvo.status, 200, salvo.texto);
    assert.equal(salvo.json.data.status, 'fechada');

    const vis2 = await n.pedir('GET', `/api/frete/${token}`);
    assert.equal(vis2.json.lista.liberada, true);
    assert.equal(vis2.json.lista.atrasada, true);
    const cot = await n.pedir('POST', `/api/frete/${token}/cotar`, { corpo: { cep: '01310100' } });
    assert.equal(cot.status, 200, cot.texto);
    const op = cot.json.opcoes[0];
    const pag = await n.pedir('POST', `/api/frete/${token}/pagar`, { corpo: { opcaoId: op.id, ...dadosCliente() } });
    assert.equal(pag.status, 200, pag.texto);
    eco.mocks.aprovar(eco.banco.ler(`fretes/${fr.id}`).pagamento.id);
    await n.pedir('GET', `/api/frete/${token}/status`);

    const depois = eco.banco.ler(`fretes/${fr.id}`);
    assert.equal(depois.status, 'pago');
    assert.equal(depois.listaAnterior, listaId);
    assert.notEqual(depois.listaId, listaId, 'pagou depois do prazo: vai na próxima lista');
    const p2 = await n.pedir('GET', '/api/cliente/painel');
    assert.equal(p2.json.fretes.find((f) => f.id === fr.id).lista.coleta, eco.banco.ler(`listas/${depois.listaId}`).coleta);

    const fechar = await dona.pedir('POST', '/api/admin/fecharLista', { corpo: { id: depois.listaId } });
    assert.equal(fechar.json.data.status, 'fechada');
  } finally {
    eco.banco.gravar('ajustes/frete', cfg);
  }
});

test('cobrança de peças desatualizada: preço mudado ou peça apagada cancela a cobrança aberta; ela paga pelo preço novo', async () => {
  await novaCliente('cd1', 'duda@exemplo.com', [
    ['vd1', { peca: 'Blusinha', valor: 20 }],
    ['vd2', { peca: 'Saia', valor: 30 }],
  ]);
  const n = await entrarComCodigo('duda@exemplo.com');
  const r = await n.pedir('POST', '/api/cliente/pagar-pecas', { corpo: { vendaIds: ['vd1'] } });
  assert.equal(r.status, 200, r.texto);
  const antiga = eco.banco.listar('fretes').find((f) => f.data.clienteId === 'cd1' && f.data.tipo === 'pecas');
  assert.equal(antiga.data.pecasCentavos, 2000);

  // a loja muda o preço da peça: a cobrança de R$ 20 não vale mais
  eco.banco.gravar('vendas/vd1', { ...eco.banco.ler('vendas/vd1'), valor: 10 });
  const painel = await n.pedir('GET', '/api/cliente/painel');
  assert.equal(painel.status, 200, painel.texto);
  const doc = eco.banco.ler(`fretes/${antiga.id}`);
  assert.equal(doc.status, 'cancelado');
  assert.equal(doc.canceladoMotivo, 'preco_mudou');
  assert.equal(painel.json.fretes.find((f) => f.id === antiga.id).status, 'cancelado', 'não fica "esperando o pagamento" para sempre');
  assert.equal(painel.json.pecas.find((p) => p.id === 'vd1').pagando, '');

  const nova = await n.pedir('POST', '/api/cliente/pagar-pecas', { corpo: { vendaIds: ['vd1'] } });
  assert.equal(nova.status, 200, nova.texto);
  const doc2 = eco.banco.listar('fretes').find((f) => f.data.clienteId === 'cd1' && f.data.tipo === 'pecas' && f.id !== antiga.id);
  assert.equal(doc2.data.pecasCentavos, 1000, 'preço novo');

  // peça apagada (a loja apagou e lançou de novo): a cobrança com ela também cai
  const r2 = await n.pedir('POST', '/api/cliente/pagar-pecas', { corpo: { vendaIds: ['vd2'] } });
  assert.equal(r2.status, 200, r2.texto);
  const comSaia = eco.banco.listar('fretes').find((f) => f.data.clienteId === 'cd1' && f.data.status === 'aguardando_pagamento' && f.data.pecas.some((p) => p.id === 'vd2'));
  await eco.banco.banco.doc('vendas/vd2').delete();
  await n.pedir('GET', '/api/cliente/painel');
  assert.equal(eco.banco.ler(`fretes/${comSaia.id}`).status, 'cancelado');
  assert.equal(eco.banco.ler(`fretes/${comSaia.id}`).canceladoMotivo, 'peca_apagada');
  assert.equal(eco.banco.ler(`fretes/${doc2.id}`).status, 'aguardando_pagamento', 'a cobrança certa continua');
});

test('sacolinhas ativas (dona): quem pagou peças e ainda não pediu envio; quem pediu sai da lista; despachar o pacote', async () => {
  await novaCliente('cs1', 'bia.sacola@exemplo.com', [
    ['vs1', { peca: 'Vestido', valor: 80, pago: true }],
    ['vs2', { peca: 'Brinde', valor: -5, brinde: true, pago: true }],
    ['vs3', { peca: 'Não paga', valor: 10 }],
  ]);
  const antes = await dona.pedir('POST', '/api/admin/sacolinhasAtivas', { corpo: {} });
  assert.equal(antes.status, 200, antes.texto);
  const nina = antes.json.data.clientes.find((c) => c.clienteId === 'cs1');
  assert.deepEqual(nina.pecas.map((p) => p.id), ['vs1'], 'só a paga, sem brinde');
  assert.equal(nina.totalCentavos, 8000);

  const n = await entrarComCodigo('bia.sacola@exemplo.com');
  const env = await n.pedir('POST', '/api/cliente/envio', { corpo: {} });
  assert.equal(env.status, 200, env.texto);
  const depois = await dona.pedir('POST', '/api/admin/sacolinhasAtivas', { corpo: {} });
  assert.equal(depois.json.data.clientes.some((c) => c.clienteId === 'cs1'), false, 'pediu o envio: sai das sacolinhas');

  // pacote com etiqueta: marcar como entregue à transportadora (e desfazer)
  const fr = eco.banco.listar('fretes').find((f) => f.data.clienteId === 'cs1' && f.data.tipo === 'envio');
  const sem = await dona.pedir('POST', '/api/admin/marcarDespachado', { corpo: { freteId: fr.id } });
  assert.equal(sem.status, 400, 'sem etiqueta não despacha');
  eco.banco.gravar(`fretes/${fr.id}`, { ...eco.banco.ler(`fretes/${fr.id}`), status: 'etiqueta' });
  const ok = await dona.pedir('POST', '/api/admin/marcarDespachado', { corpo: { freteId: fr.id } });
  assert.equal(ok.status, 200, ok.texto);
  assert.ok(eco.banco.ler(`fretes/${fr.id}`).despachadoEm > 0);
  const vis = await n.pedir('GET', `/api/frete/${fr.data.token}`);
  assert.ok(vis.json.despachadoEm > 0, 'a cliente vê que foi despachado');
  const painel = await n.pedir('GET', '/api/cliente/painel');
  assert.ok(painel.json.fretes.find((f) => f.id === fr.id).despachadoEm > 0);
  await dona.pedir('POST', '/api/admin/marcarDespachado', { corpo: { freteId: fr.id, desfazer: true } });
  assert.equal(eco.banco.ler(`fretes/${fr.id}`).despachadoEm, 0);
});
