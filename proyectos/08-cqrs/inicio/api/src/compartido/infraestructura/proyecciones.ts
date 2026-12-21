import type { EventoDeIntegracion } from '@pedidos/contratos';
import { asc, eq, gt, inArray, max, sql } from 'drizzle-orm';
import { eventos, posiciones } from '../registro/esquema';
import type { BaseDeDatos, Db, Tx } from './db';
import { porEscribir } from '../dominio/por-escribir';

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
/** Lee desde donde se quedó. La fila y la posición cambian en la misma transacción: nada se pierde ni se aplica dos veces. */
export async function ejecutarProyeccion(_db: BaseDeDatos, _p: Proyeccion): Promise<number> {
  // Falta: leer la posición de esta proyección, pedir el lote que sigue (`desde`) y aplicar cada evento con su posición, juntos.
  // Si cambió una fila, avisar: pero solo cuando la transacción ya terminó.
  return 0;
}
/** Vacía la vista y la vuelve a llenar desde el primer evento. En una sola transacción: quien está mirando ve la vieja hasta el final. */
export async function reconstruir(_db: BaseDeDatos, _p: Proyeccion): Promise<number> {
  return porEscribir('reconstruir');
}
/** Cuántos números le faltan a cada una. Una proyección detenida no da errores: solo muestra datos viejos. */
export async function atrasos(db: BaseDeDatos, nombres: string[]): Promise<Record<string, number>> {
  const [ultimo] = await db.select({ numero: max(eventos.numero) }).from(eventos);
  const total = ultimo?.numero ?? 0;
  const filas = await db.select({ nombre: posiciones.nombre, atraso: sql<number>`(${total} - ${posiciones.numero})::int` }).from(posiciones).where(inArray(posiciones.nombre, nombres));
  return Object.fromEntries(nombres.map((n) => [n, filas.find((f) => f.nombre === n)?.atraso ?? total]));
}
