import { randomUUID } from 'node:crypto';
import type { MiddlewareHandler } from 'hono';
import { getCookie, setCookie } from 'hono/cookie';

export type Entorno = { Variables: { clienteId: string } };

// #region sesion
/** La sesión vive en una cookie que el código de la página no puede leer. En un sistema real la crearía el inicio de sesión. */
export const conSesion: MiddlewareHandler<Entorno> = async (c, siguiente) => {
  const clienteId = getCookie(c, 'sesion') ?? randomUUID();
  setCookie(c, 'sesion', clienteId, { httpOnly: true, sameSite: 'Lax', path: '/', maxAge: 60 * 60 * 24 * 30 });
  c.set('clienteId', clienteId);
  await siguiente();
};
// #endregion sesion
