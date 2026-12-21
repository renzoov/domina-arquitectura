import type { MiddlewareHandler } from 'hono';
import type { MemoriaCompartida } from './memoria';

// #region por-cliente
/** Que uno solo no pueda gastar lo de todos. La cuenta es compartida: si cada copia llevara la suya, el límite real sería el triple. */
export const limitarPorCliente = (memoria: MemoriaCompartida, { capacidad = 10, porSegundo = 0.5 } = {}): MiddlewareHandler => async (c, siguiente) => {
  const quien = c.req.header('x-cliente-id') ?? c.req.header('x-real-ip') ?? 'desconocido';       // x-real-ip la pone nuestro balanceador
  const pasa = await memoria.gastarFicha(`fichas:${quien}`, capacidad, porSegundo).catch(() => true);      // sin la cuenta, mejor atender
  if (!pasa) return c.json({ error: 'demasiadas_peticiones', mensaje: 'Vas muy rápido. Espera un momento e inténtalo otra vez' }, 429, { 'Retry-After': String(Math.ceil(1 / porSegundo)) });
  await siguiente();
};
// #endregion por-cliente

// #region en-curso
/** Más peticiones de las que se pueden atender: decir que no enseguida, antes de que esperen todas. Lo que mueve dinero siempre pasa. */
export const limitarEnCurso = (maximo: number, siempre: string[] = []): MiddlewareHandler => {
  let enCurso = 0;
  return async (c, siguiente) => {
    if (siempre.includes(c.req.path)) return siguiente();
    if (enCurso >= maximo) return c.json({ error: 'ocupado', mensaje: 'Hay muchos pedidos en este momento. Inténtalo en unos segundos' }, 503, { 'Retry-After': '2' });
    enCurso++;
    try { await siguiente(); } finally { enCurso--; }
  };
};
// #endregion en-curso
