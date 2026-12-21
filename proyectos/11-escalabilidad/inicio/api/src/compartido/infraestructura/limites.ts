import type { MiddlewareHandler } from 'hono';
import type { MemoriaCompartida } from './memoria';
/** Que uno solo no pueda gastar lo de todos. La cuenta es compartida: si cada copia llevara la suya, el límite real sería el triple. */
export const limitarPorCliente = (_memoria: MemoriaCompartida, { capacidad = 10, porSegundo = 0.5 } = {}): MiddlewareHandler => async (_c, siguiente) => {
  // Falta: gastar una ficha del cliente (`x-cliente-id`, o `x-real-ip`). Sin fichas, un 429 con `Retry-After`. Si no se puede contar, se atiende.
  void [capacidad, porSegundo];
  await siguiente();
};
/** Más peticiones de las que se pueden atender: decir que no enseguida, antes de que esperen todas. Lo que mueve dinero siempre pasa. */
export const limitarEnCurso = (_maximo: number, _siempre: string[] = []): MiddlewareHandler => async (_c, siguiente) => {
  // Falta: contar las que están en curso. Si ya hay `maximo`, un 503 con `Retry-After`. Las rutas de `siempre` pasan sin contar.
  await siguiente();
};
