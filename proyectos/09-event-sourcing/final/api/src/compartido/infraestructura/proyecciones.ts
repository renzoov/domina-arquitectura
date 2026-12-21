import type { EventoDeIntegracion } from '@pedidos/contratos';
import { asc, eq, gt, max } from 'drizzle-orm';
import { eventos, posiciones } from '../registro/esquema';
import type { BaseDeDatos, Db, Tx } from './db';

/** Una lista de eventos en orden: el registro común, o el almacén de un módulo. */
export interface Fuente<E> {
  leer(db: Db, desde: number, limite: number): Promise<{ numero: number; evento: E }[]>;
  ultimo(db: Db): Promise<number>;
}
export const registroComun: Fuente<EventoDeIntegracion> = {
  leer: (db, desde, limite) => db.select().from(eventos).where(gt(eventos.numero, desde)).orderBy(asc(eventos.numero)).limit(limite),
  ultimo: async (db) => (await db.select({ n: max(eventos.numero) }).from(eventos))[0]?.n ?? 0,
};

export interface Proyeccion<E, Fila = unknown> {
  nombre: string;
  fuente: Fuente<E>;
  /** Solo escribe su tabla: ni correos ni cobros, porque al reconstruir se repite todo. Devuelve la fila si cambió. */
  aplicar(tx: Tx, e: E): Promise<Fila | undefined>;
  vaciar(tx: Tx): Promise<unknown>;
  /** Se llama cuando el cambio ya está guardado. */
  avisar?(fila: Fila): void;
}
const LOTE = 100, LOTE_GRANDE = 1_000;
const posicionDe = async (db: Db, nombre: string) => (await db.select().from(posiciones).where(eq(posiciones.nombre, nombre)))[0]?.numero ?? 0;
const anotarPosicion = (db: Db, nombre: string, numero: number) =>
  db.insert(posiciones).values({ nombre, numero }).onConflictDoUpdate({ target: posiciones.nombre, set: { numero } });

// #region en-vivo
/** En vivo: de a pocos, y la fila y la posición cambian juntas. */
export async function ejecutarProyeccion<E>(db: BaseDeDatos, p: Proyeccion<E>): Promise<number> {
  const lote = await p.fuente.leer(db, await posicionDe(db, p.nombre), LOTE);
  for (const { numero, evento } of lote) {
    const fila = await db.transaction(async (tx) => {
      const cambio = await p.aplicar(tx, evento);
      await anotarPosicion(tx, p.nombre, numero);
      return cambio;
    });
    if (fila) p.avisar?.(fila);
  }
  return lote.length;
}
// #endregion en-vivo

// #region en-lote
/** En lote: la misma función sobre toda la historia, en una sola transacción. */
export const reconstruir = <E>(db: BaseDeDatos, p: Proyeccion<E>): Promise<number> => db.transaction(async (tx) => {
  await p.vaciar(tx);
  let hasta = 0, total = 0;
  for (let lote = await p.fuente.leer(tx, 0, LOTE_GRANDE); lote.length > 0; lote = await p.fuente.leer(tx, hasta, LOTE_GRANDE)) {
    for (const { numero, evento } of lote) { await p.aplicar(tx, evento); hasta = numero; }
    total += lote.length;
  }
  await anotarPosicion(tx, p.nombre, hasta);
  return total;
});
// #endregion en-lote

// #region seguir
/** Para lo que sale de la base: llamar a otro sistema o publicar. Hace y después anota, así que puede repetir: `hacer` tiene que
 *  tolerarlo. Si falla, se detiene ahí y lo intenta en la próxima vuelta. */
export async function seguir<E>(db: BaseDeDatos, nombre: string, fuente: Fuente<E>, hacer: (e: E) => Promise<void>, hasta = Infinity): Promise<number> {
  const lote = (await fuente.leer(db, await posicionDe(db, nombre), LOTE)).filter((x) => x.numero <= hasta);
  for (const { numero, evento } of lote) {
    await hacer(evento);
    await anotarPosicion(db, nombre, numero);
  }
  return lote.length;
}
// #endregion seguir

/** Cuántos números le faltan a cada una. Una proyección detenida no da errores: solo muestra datos viejos. */
export const atrasos = async (db: BaseDeDatos, proyecciones: Pick<Proyeccion<unknown>, 'nombre' | 'fuente'>[]): Promise<Record<string, number>> =>
  Object.fromEntries(await Promise.all(proyecciones.map(async (p) => [p.nombre, await p.fuente.ultimo(db) - await posicionDe(db, p.nombre)] as const)));
