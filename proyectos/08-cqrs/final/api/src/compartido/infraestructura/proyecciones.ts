import type { EventoDeIntegracion } from '@pedidos/contratos';
import { asc, eq, gt, inArray, max, sql } from 'drizzle-orm';
import { eventos, posiciones } from '../registro/esquema';
import type { BaseDeDatos, Db, Tx } from './db';

export interface Proyeccion<Fila = unknown> {
  nombre: string;
  /** Solo escribe su tabla: ni correos ni avisos, porque al reconstruir se repite todo. Devuelve la fila si cambió. */
  aplicar(tx: Tx, e: EventoDeIntegracion): Promise<Fila | undefined>;
  vaciar(tx: Tx): Promise<unknown>;
  /** Se llama cuando el cambio ya está guardado. */
  avisar?(fila: Fila): void;
}
const LOTE = 100;
const desde = (db: Db, numero: number) => db.select().from(eventos).where(gt(eventos.numero, numero)).orderBy(asc(eventos.numero)).limit(LOTE);
const anotarPosicion = (tx: Tx, nombre: string, numero: number) =>
  tx.insert(posiciones).values({ nombre, numero }).onConflictDoUpdate({ target: posiciones.nombre, set: { numero } });

// #region ejecutar
/** Lee desde donde se quedó. La fila y la posición cambian en la misma transacción: nada se pierde ni se aplica dos veces. */
export async function ejecutarProyeccion(db: BaseDeDatos, p: Proyeccion): Promise<number> {
  const [separador] = await db.select().from(posiciones).where(eq(posiciones.nombre, p.nombre));
  const lote = await desde(db, separador?.numero ?? 0);
  for (const { numero, evento } of lote) {
    const fila = await db.transaction(async (tx) => {
      const cambio = await p.aplicar(tx, evento);
      await anotarPosicion(tx, p.nombre, numero);
      return cambio;
    });
    if (fila) p.avisar?.(fila);                    // la transacción ya terminó: lo que se avisa, ocurrió
  }
  return lote.length;
}
// #endregion ejecutar

// #region reconstruir
/** Vacía la vista y la vuelve a llenar desde el primer evento. En una sola transacción: quien está mirando ve la vieja hasta el final. */
export const reconstruir = (db: BaseDeDatos, p: Proyeccion): Promise<number> => db.transaction(async (tx) => {
  await p.vaciar(tx);
  let hasta = 0, total = 0;
  for (let lote = await desde(tx, 0); lote.length > 0; lote = await desde(tx, hasta)) {
    for (const { numero, evento } of lote) { await p.aplicar(tx, evento); hasta = numero; }
    total += lote.length;
  }
  await anotarPosicion(tx, p.nombre, hasta);
  return total;
});
// #endregion reconstruir

// #region atraso
/** Cuántos números le faltan a cada una. Una proyección detenida no da errores: solo muestra datos viejos. */
export async function atrasos(db: BaseDeDatos, nombres: string[]): Promise<Record<string, number>> {
  const [ultimo] = await db.select({ numero: max(eventos.numero) }).from(eventos);
  const total = ultimo?.numero ?? 0;
  const filas = await db.select({ nombre: posiciones.nombre, atraso: sql<number>`(${total} - ${posiciones.numero})::int` }).from(posiciones).where(inArray(posiciones.nombre, nombres));
  return Object.fromEntries(nombres.map((n) => [n, filas.find((f) => f.nombre === n)?.atraso ?? total]));
}
// #endregion atraso
