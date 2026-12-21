import type { Context, MiddlewareHandler } from 'hono';
import { setCookie } from 'hono/cookie';
import type { BaseDeDatos } from './db';
import type { Deps } from './deps';
const MARCA = 'ultima_escritura', SEGUNDOS = 5;

/** Quien acaba de cambiar algo se lleva una marca. */
export const marcarEscrituras: MiddlewareHandler = async (c, siguiente) => {
  await siguiente();
  if (c.req.method !== 'GET' && c.res.ok) setCookie(c, MARCA, String(Date.now()), { httpOnly: true, sameSite: 'Lax', path: '/', maxAge: SEGUNDOS });
};

/** La réplica va un poco atrás. Quien tiene la marca lee de la principal, para no perder de vista lo que acaba de hacer. */
export async function leyendo<T>(_c: Context, { db }: Deps, leer: (db: BaseDeDatos) => Promise<T>): Promise<T> {
  // Falta: usar `replica` si hay, y si quien pregunta no tiene la marca. Si no contesta, anotarlo y leer de la principal.
  return leer(db);
}
