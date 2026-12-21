import type { z } from 'zod';
import { ConflictoDeConcurrencia } from '../dominio/error-de-dominio';
import type { Deps } from './deps';

type Handler<P, D, R> = (peticion: P, deps: D) => Promise<R>;

// #region con-reintento
/** Dos cambios a la vez sobre lo mismo: el que perdió vuelve a leer y a decidir. */
export const conReintento = async <T>(fn: () => Promise<T>, intentos = 3): Promise<T> => {
  try { return await fn(); }
  catch (e) { if (e instanceof ConflictoDeConcurrencia && intentos > 1) return conReintento(fn, intentos - 1); throw e; }
};
// #endregion con-reintento

const registrado = <P, D extends Deps, R>(nombre: string, h: Handler<P, D, R>): Handler<P, D, R> => async (p, deps) => {
  const t0 = performance.now();
  const ms = () => Math.round(performance.now() - t0);
  try {
    const r = await h(p, deps);
    deps.log.info({ nombre, ms: ms() }, 'ok');
    return r;
  } catch (e) {
    deps.log.warn({ nombre, ms: ms(), error: String(e) }, 'falló');
    throw e;
  }
};

/** Cambia algo. No abre una transacción: la abre quien guarda, una por agregado. */
export const comando = <E extends z.ZodType, D extends Deps, R>(nombre: string, esquema: E, h: Handler<z.output<E>, D, R>): Handler<z.input<E>, D, R> =>
  registrado(nombre, async (p, deps) => { const valida = esquema.parse(p); return conReintento(() => h(valida, deps)); });

/** Solo lee. */
export const consulta = <E extends z.ZodType, D extends Deps, R>(nombre: string, esquema: E, h: Handler<z.output<E>, D, R>): Handler<z.input<E>, D, R> =>
  registrado(nombre, async (p, deps) => h(esquema.parse(p), deps));
