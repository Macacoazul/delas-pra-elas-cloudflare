/**
 * O aviso "estamos ao vivo": a equipe liga quando a live começa e desliga quando acaba; as clientes veem na Minha central
 * (inclusive na tela de entrada, antes de logar). Se ninguém desligar, o aviso some sozinho depois de 6 horas.
 *
 *   loja/live   { aoVivo, desde, ate, por }
 */
import { ErroNegocio, lerConfig } from './dados.js';

const DURACAO_MAXIMA_MS = 6 * 3600 * 1000;

/** O que qualquer pessoa pode saber: se está ao vivo agora, desde quando, e o Instagram da loja. */
export async function statusDaLive(ctx) {
  const [s, cfg] = await Promise.all([ctx.db.doc('loja/live').get(), lerConfig(ctx)]);
  const d = s.exists ? s.data() : {};
  const aoVivo = d.aoVivo === true && Number(d.ate) > ctx.now();
  return { aoVivo, desde: aoVivo ? Number(d.desde) || 0 : 0, instagram: cfg.central.instagram };
}

/** Liga ou desliga o aviso (equipe ou dona, logadas). */
export async function marcarLive(ctx, eu, entrada) {
  const aoVivo = entrada && entrada.aoVivo;
  if (typeof aoVivo !== 'boolean') throw new ErroNegocio('parametro_invalido', 'Diga se a live começou (sim) ou acabou (não).');
  const agora = ctx.now();
  await ctx.db.doc('loja/live').set(aoVivo ? { aoVivo: true, desde: agora, ate: agora + DURACAO_MAXIMA_MS, por: String(eu.email || '').slice(0, 120) } : { aoVivo: false, desde: 0, ate: 0, por: String(eu.email || '').slice(0, 120) });
  return statusDaLive(ctx);
}
