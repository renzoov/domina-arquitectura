import type { MiddlewareHandler } from 'hono';
import { sign, verify } from 'hono/jwt';

const VIGENCIA_S = 60;

// #region identidad
/** Quién llama, a quién, y hasta cuándo vale. Dura un minuto: si alguien lo copia, le sirve de poco. */
export const presentarse = (quien: string, destino: string, clave: string): Promise<string> =>
  sign({ iss: quien, aud: destino, exp: Math.floor(Date.now() / 1000) + VIGENCIA_S }, clave, 'HS256');

/** Estar dentro de la red no alcanza. Se comprueba que el pase sea auténtico (401) y que quien llama tenga permiso (403). */
export const soloPara = (yo: string, clave: string, permitidos: readonly string[]): MiddlewareHandler => async (c, siguiente) => {
  const pase = c.req.header('authorization')?.replace(/^Bearer /, '') ?? '';
  const quien = await verify(pase, clave, 'HS256').then((p) => (p.aud === yo ? p.iss : null), () => null);
  if (typeof quien !== 'string') return c.json({ error: 'sin_identificar', mensaje: 'Falta un pase válido' }, 401);
  if (!permitidos.includes(quien)) return c.json({ error: 'sin_permiso', mensaje: `${quien} no puede hacer esto` }, 403);
  await siguiente();
};
// #endregion identidad
