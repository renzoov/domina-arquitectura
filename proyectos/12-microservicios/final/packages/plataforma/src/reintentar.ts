import { setTimeout as esperar } from 'node:timers/promises';
import CircuitBreaker from 'opossum';
import type { Log } from '@pedidos/plataforma/deps';

// #region reintentar
/** Cada intento tiene su límite de tiempo. Entre uno y otro se espera cada vez más, con algo de azar para que no vuelvan todos juntos.
 *  Solo para lo que se puede repetir sin daño. */
export async function reintentar<T>(hacer: (senal: AbortSignal) => Promise<T>, { intentos = 2, limiteMs = 800, baseMs = 100 } = {}): Promise<T> {
  for (let i = 1; ; i++) {
    try { return await hacer(AbortSignal.timeout(limiteMs)); }
    catch (e) {
      if (i >= intentos) throw e;
      await esperar(baseMs * 2 ** (i - 1) * (0.5 + Math.random()));
    }
  }
}
// #endregion reintentar

// #region interruptor
export interface Umbral { limiteMs?: number; minimoDeLlamadas?: number; descansoMs?: number }
/** Si la mitad de las llamadas falla, deja de llamar por un rato y falla enseguida. Después prueba con una. */
export function conInterruptor<A extends unknown[], R>(nombre: string, hacer: (...a: A) => Promise<R>, log: Log, { limiteMs = 3_000, minimoDeLlamadas = 5, descansoMs = 10_000 }: Umbral = {}): (...a: A) => Promise<R> {
  const interruptor = new CircuitBreaker(hacer, { timeout: limiteMs, volumeThreshold: minimoDeLlamadas, errorThresholdPercentage: 50, resetTimeout: descansoMs });
  interruptor.on('open', () => log.error({ nombre, descansoMs }, 'interruptor abierto: no se llama por un rato'));
  interruptor.on('close', () => log.info({ nombre }, 'interruptor cerrado: todo vuelve a la normalidad'));
  return (...a) => interruptor.fire(...a);
}
// #endregion interruptor

// #region mamparo
export class SinLugar extends Error {}
/** Un máximo de llamadas a la vez por dependencia. Si una se vuelve lenta, ocupa sus lugares y no los de las demás. */
export function conMamparo<A extends unknown[], R>(maximo: number, hacer: (...a: A) => Promise<R>): (...a: A) => Promise<R> {
  let enCurso = 0;
  return async (...a) => {
    if (enCurso >= maximo) throw new SinLugar(`ya hay ${maximo} llamadas en curso`);
    enCurso++;
    try { return await hacer(...a); } finally { enCurso--; }
  };
}
// #endregion mamparo
