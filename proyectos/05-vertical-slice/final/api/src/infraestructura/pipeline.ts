import type { z } from 'zod';
import type { BaseDeDatos } from './db';
import type { Deps } from './deps';

// #region pipeline
export type Handler<P, R> = (peticion: P, deps: Deps) => Promise<R>;
export type Paso = <P, R>(peticion: P, deps: Deps, siguiente: Handler<P, R>) => Promise<R>;

export const componer = <P, R>(pasos: Paso[], handler: Handler<P, R>): Handler<P, R> =>
  pasos.reduceRight<Handler<P, R>>((sig, paso) => (p, d) => paso(p, d, sig), handler);

export const registrar = (nombre: string): Paso => async (p, deps, sig) => {
  const t0 = performance.now();
  try {
    const r = await sig(p, deps);
    deps.log.info({ nombre, ms: Math.round(performance.now() - t0) }, 'ok');
    return r;
  } catch (e) {
    deps.log.warn({ nombre, ms: Math.round(performance.now() - t0), error: String(e) }, 'falló');
    throw e;
  }
};

export const validar = (esquema: z.ZodType<any>): Paso => async (p, deps, sig) => sig(esquema.parse(p), deps);

export const enTransaccion: Paso = async (p, deps, sig) => {
  const pendientes: (() => Promise<void>)[] = [];
  const r = await (deps.db as BaseDeDatos).transaction((tx) => sig(p, { ...deps, db: tx, despues: (t) => { pendientes.push(t); } }));
  for (const tarea of pendientes) await tarea();   // ya está confirmado: ahora sí se puede avisar
  return r;
};
// #endregion pipeline

// #region atajos
/** Cambia algo: con transacción, salvo que la rebanada abra la suya. */
export const comando = <E extends z.ZodType, R>(nombre: string, esquema: E, h: Handler<z.output<E>, R>, { transaccion = true } = {}) =>
  componer([registrar(nombre), validar(esquema), ...(transaccion ? [enTransaccion] : [])], h as Handler<unknown, R>);

/** Solo lee: sin transacción. */
export const consulta = <E extends z.ZodType, R>(nombre: string, esquema: E, h: Handler<z.output<E>, R>) =>
  componer([registrar(nombre), validar(esquema)], h as Handler<unknown, R>);
// #endregion atajos
