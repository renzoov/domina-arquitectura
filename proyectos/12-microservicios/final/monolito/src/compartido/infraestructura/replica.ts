import type { Context, MiddlewareHandler } from 'hono';
import { getCookie, setCookie } from 'hono/cookie';
import { esErrorDeConexion, type BaseDeDatos } from '@pedidos/plataforma/db';
import type { Deps } from './deps';

// #region replica
const MARCA = 'ultima_escritura', SEGUNDOS = 5;

/** Quien acaba de cambiar algo se lleva una marca. */
export const marcarEscrituras: MiddlewareHandler = async (c, siguiente) => {
  await siguiente();
  if (c.req.method !== 'GET' && c.res.ok) setCookie(c, MARCA, String(Date.now()), { httpOnly: true, sameSite: 'Lax', path: '/', maxAge: SEGUNDOS });
};

/** La réplica va un poco atrás. Quien tiene la marca lee de la principal, para no perder de vista lo que acaba de hacer. */
export async function leyendo<T>(c: Context, { db, replica, log }: Deps, leer: (db: BaseDeDatos) => Promise<T>): Promise<T> {
  if (!replica || getCookie(c, MARCA)) return leer(db);
  try { return await leer(replica); }
  catch (e) {
    if (!esErrorDeConexion(e)) throw e;
    log.error({ error: String(e) }, 'la réplica no contesta: se lee de la principal');
    return leer(db);
  }
}
// #endregion replica
