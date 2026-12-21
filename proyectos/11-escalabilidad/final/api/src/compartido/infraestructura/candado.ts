import { sql } from 'drizzle-orm';
import type { BaseDeDatos } from './db';

// #region candado
/** Un número por tarea, igual en todas las copias. */
export const TAREA = { repartir: 4201, pasarela: 4202, asignar: 4203, tiempos: 4204 } as const;

/** De todas las copias, la hace una. Las demás no esperan: lo intentarán en su próxima vuelta.
 *  El candado es de la transacción, así que se suelta solo, también si el proceso muere a la mitad. */
export const soloUna = (db: BaseDeDatos, tarea: number, hacer: () => Promise<unknown>): Promise<boolean> => db.transaction(async (tx) => {
  const { rows } = await tx.execute<{ mio: boolean }>(sql`select pg_try_advisory_xact_lock(${tarea}) as mio`);
  if (!rows[0]?.mio) return false;
  await hacer();
  return true;
});
// #endregion candado
