/**
 * Rotas da área da cliente (/api/cliente/...). Quem pode chamar cada uma está na tabela (rotas.js):
 *   'publica'  entrar (pedir código, digitar código, Google) e sair
 *   'cliente'  precisa da sessão da cliente; `p.cliente.clienteId` vem do cookie assinado, nunca do pedido
 *
 * Cada função devolve { http, corpo } — e, quando mexe no login, também `cookies` (servidor.js monta os Set-Cookie)
 * ou `redirecionar` (as idas e voltas do Google são navegações, não chamadas da página).
 */
import * as Login from './login-cliente.js';
import * as Central from './central.js';
import * as Live from './live.js';

const objeto = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
const ok = (corpo) => ({ http: 200, corpo });

const metodos = async (ctx) => ok(await Login.metodos(ctx));
const pedirCodigo = async (ctx, p) => ok(await Login.pedirCodigo(ctx, { email: objeto(p.corpo).email, ip: p.ip }));
const entrar = (ctx, p) => Login.entrarComCodigo(ctx, { email: objeto(p.corpo).email, codigo: objeto(p.corpo).codigo, ip: p.ip });
const google = (ctx, p) => Login.iniciarGoogle(ctx, { origem: p.origem });
const googleRetorno = (ctx, p) => Login.voltarDoGoogle(ctx, { consulta: p.consulta, cabecalhoCookie: p.cabecalhos.cookie, origem: p.origem, ip: p.ip });
const sair = async () => Login.sair();
const entrarComSenha = (ctx, p) => Login.entrarComSenha(ctx, { identificador: objeto(p.corpo).identificador, senha: objeto(p.corpo).senha, ip: p.ip });
const primeiroAcesso = (ctx, p) => { const c = objeto(p.corpo); return Login.primeiroAcesso(ctx, { identificador: c.identificador, cpf: c.cpf, senha: c.senha, ip: p.ip }); };
const criarConta = (ctx, p) => { const c = objeto(p.corpo); return Login.criarConta(ctx, { nome: c.nome, email: c.email, whatsapp: c.whatsapp, instagram: c.instagram, senha: c.senha, ip: p.ip }); };
const trocarSenha = (ctx, p) => Login.trocarSenha(ctx, p.cliente.clienteId, objeto(p.corpo));

const painel = async (ctx, p) => ok(await Central.painel(ctx, p.cliente.clienteId));
const salvarPerfil = async (ctx, p) => ok(await Central.salvarPerfil(ctx, p.cliente.clienteId, objeto(p.corpo)));
const pedirFrete = async (ctx, p) => ok(await Central.pedirFrete(ctx, p.cliente.clienteId, objeto(p.corpo)));
const pagarPecas = async (ctx, p) => ok(await Central.pagarPecas(ctx, p.cliente.clienteId, objeto(p.corpo)));
const pedirEnvio = async (ctx, p) => ok(await Central.pedirEnvio(ctx, p.cliente.clienteId, objeto(p.corpo)));
const conferirPagamentos = async (ctx, p) => ok(await Central.conferirPagamentos(ctx, p.cliente.clienteId));
const preencher = async (ctx, p) => ok(await Central.preencher(ctx, p.cliente.clienteId, p.params.token));
const cep = async (ctx, p) => ok(await Central.cep(ctx, p.params.cep));
const live = async (ctx) => ok(await Live.statusDaLive(ctx));
const marcarLive = async (ctx, p) => ok(await Live.marcarLive(ctx, p.eu, objeto(p.corpo)));

export { entrarComSenha, primeiroAcesso, criarConta, trocarSenha, metodos, pedirCodigo, entrar, google, googleRetorno, sair, painel, salvarPerfil, pedirFrete, pagarPecas, pedirEnvio, conferirPagamentos, preencher, cep, live, marcarLive };
