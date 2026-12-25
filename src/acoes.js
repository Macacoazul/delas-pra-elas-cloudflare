/**
 * Comandos da dona (chamados pela tela de Fretes):  POST /api/admin/<comando>.
 * Quem pode chamar é conferido em servidor.js (só a conta "dono"); aqui ficam as regras de cada comando.
 */
import * as Fretes from './fretes.js';
import * as Cred from './credenciais.js';
import * as Perfis from './perfis.js';
import * as Listas from './listas.js';
import * as Central from './central.js';
import * as LoginCliente from './login-cliente.js';
import { ErroNegocio, lerConfig, normalizarConfig } from './dados.js';
import { mudancasEmJson } from './banco-d1.js';

/** Resposta que já é texto JSON (o banco monta; o Worker só repassa — economiza processamento no plano grátis). */
export class JsonPronto {
  constructor(texto) {
    this.texto = texto;
  }
}

function exigirTexto(v, nome) {
  if (typeof v !== 'string' || v.length < 5 || v.length > 40 || !/^[A-Za-z0-9]+$/.test(v)) throw new ErroNegocio('parametro_invalido', `Parâmetro inválido: ${nome}.`);
  return v;
}

/** Lista de fretes para a tela: na primeira vez os 200 mais novos; depois, só o que mudou desde o último número. */
async function listarFretes(ctx, _u, d) {
  const desde = Math.max(0, Math.floor(Number(d && d.desde) || 0));
  return new JsonPronto(await mudancasEmJson(ctx.db, ['fretes'], desde, { limite: 300, recentes: { campo: 'criadoEm', n: 200 } }));
}

async function salvarAjustes(ctx, _u, d) {
  // A tela de Ajustes não mexe nos pontos de postagem: eles ficam como estavam. A área das clientes só muda se vier junto.
  const atual = await lerConfig(ctx);
  const limpo = normalizarConfig({ ...(d || {}), agencias: atual.agencias, central: d && d.central !== undefined ? d.central : atual.central });
  await ctx.db.doc('ajustes/frete').set(limpo);
  return limpo;
}

/** Peças da cliente (id, nome, data, valor e se já está paga): sugerem o valor declarado e deixam escolher o que entra no link de pagamento. */
async function vendasDaCliente(ctx, _u, d) {
  const id = d && d.clienteId;
  if (typeof id !== 'string' || !/^[A-Za-z0-9_-]{1,64}$/.test(id)) throw new ErroNegocio('parametro_invalido', 'Parâmetro inválido: clienteId.');
  const q = await ctx.db.collection('vendas').where('clienteId', '==', id).get();
  return q.docs
    .filter((s) => s.data() && s.data().data)
    .map((s) => ({ id: s.id, data: s.data().data, valor: Number(s.data().valor) || 0, peca: String(s.data().peca || '').slice(0, 80), pago: s.data().pago === true }));
}

const acoes = {
  criarFrete: (ctx, usuario, d) => Fretes.criarFrete(ctx, usuario, d || {}),
  cancelarFrete: (ctx, _u, d) => Fretes.cancelarFrete(ctx, exigirTexto(d && d.freteId, 'freteId')),
  gerarEtiqueta: (ctx, _u, d) => Fretes.gerarEtiqueta(ctx, exigirTexto(d && d.freteId, 'freteId'), { confirmarDiferenca: !!(d && d.confirmarDiferenca) }),
  urlEtiqueta: (ctx, _u, d) => Fretes.urlEtiqueta(ctx, exigirTexto(d && d.freteId, 'freteId')),
  atualizarFrete: (ctx, _u, d) => Fretes.atualizarAgora(ctx, exigirTexto(d && d.freteId, 'freteId')),
  perfilCliente: async (ctx, _u, d) => {
    const id = exigirTexto(d && d.clienteId, 'clienteId');
    return { ...(await Perfis.lerPerfil(ctx, id)), temSenha: await LoginCliente.temSenha(ctx, id) };
  },
  apagarCliente: (ctx, _u, d) => Perfis.apagarCliente(ctx, exigirTexto(d && d.clienteId, 'clienteId')),
  juntarClientes: (ctx, _u, d) => Perfis.juntarClientes(ctx, exigirTexto(d && d.de, 'de'), exigirTexto(d && d.para, 'para')),
  clientesDuplicadas: (ctx) => Perfis.possiveisDuplicadas(ctx),
  zerarSenhaCliente: (ctx, _u, d) => LoginCliente.zerarSenha(ctx, exigirTexto(d && d.clienteId, 'clienteId')),
  salvarPerfilCliente: (ctx, _u, d) => Perfis.salvarPerfil(ctx, exigirTexto(d && d.clienteId, 'clienteId'), (d && d.perfil) || {}),
  importarClientes: async (ctx) => {
    // algumas rodadas por chamada (cada uma processa um pedaço); o resto fica para a próxima chamada ou para a rotina
    const total = { importadas: 0, atualizadas: 0, restantes: 0, avisos: [] };
    for (let i = 0; i < 2; i += 1) {
      const r = await Perfis.processarImportacao(ctx);
      total.importadas += r.importadas;
      total.atualizadas += r.atualizadas;
      total.avisos.push(...r.avisos);
      total.restantes = r.restantes;
      if (!r.restantes) break;
    }
    return total;
  },
  agenciasDoFrete: (ctx, _u, d) => Fretes.agenciasDoFrete(ctx, exigirTexto(d && d.freteId, 'freteId')),
  escolherAgencia: (ctx, _u, d) => Fretes.escolherAgencia(ctx, d || {}),
  statusCredenciais: (ctx) => Cred.status(ctx),
  salvarCredenciais: (ctx, _u, d) => Cred.salvar(ctx, d || {}),
  testarConexoes: (ctx) => Cred.testar(ctx),
  listarFretes,
  lerAjustes: (ctx) => lerConfig(ctx),
  salvarAjustes,
  vendasDaCliente,
  marcarDespachado: (ctx, _u, d) => Fretes.marcarDespachado(ctx, exigirTexto(d && d.freteId, 'freteId'), { desfazer: !!(d && d.desfazer) }),
  sacolinhasAtivas: (ctx) => Central.sacolinhasAtivas(ctx),
  listarListas: (ctx) => Listas.listar(ctx),
  salvarLista: (ctx, _u, d) => Listas.salvar(ctx, exigirTexto(d && d.id, 'id'), d || {}),
  fecharLista: (ctx, _u, d) => Listas.fechar(ctx, exigirTexto(d && d.id, 'id')),
};

export { acoes };
