import { EventoDeIntegracion } from '@pedidos/contratos';
import { and, asc, eq, isNull, lt, sql } from 'drizzle-orm';
import { integer, jsonb, serial, text, timestamp, type PgSchema } from 'drizzle-orm/pg-core';
import type { Bus } from './bus';
import type { BaseDeDatos, Db } from './db';

// #region outbox
/** Cada módulo tiene su bandeja de salida, en su propio esquema. */
export const tablaOutbox = (esquema: PgSchema) => esquema.table('outbox', {
  id: serial('id').primaryKey(),
  evento: jsonb('evento').$type<EventoDeIntegracion>().notNull(),
  intentos: integer('intentos').notNull().default(0),
  ultimoError: text('ultimo_error'),
  creadoEn: timestamp('creado_en', { withTimezone: true }).notNull().defaultNow(),
  publicadoEn: timestamp('publicado_en', { withTimezone: true }),
});
export type Outbox = ReturnType<typeof tablaOutbox>;

/** Con la transacción que guarda el cambio: o quedan los dos, o ninguno. */
export async function anotar(tx: Db, outbox: Outbox, ...eventos: EventoDeIntegracion[]) {
  if (eventos.length) await tx.insert(outbox).values(eventos.map((evento) => ({ evento })));
}
// #endregion outbox

// #region despachador
const INTENTOS = 10;

/** Reparte lo pendiente de cada módulo. Devuelve cuántos eventos repartió. */
export async function despacharOutbox(db: BaseDeDatos, bus: Bus, bandejas: Outbox[]): Promise<number> {
  let repartidos = 0;
  for (const outbox of bandejas) {
    const pendientes = await db.select().from(outbox).where(and(isNull(outbox.publicadoEn), lt(outbox.intentos, INTENTOS))).orderBy(asc(outbox.id)).limit(100);
    for (const f of pendientes) {
      try {
        await bus.publicar(EventoDeIntegracion.parse(f.evento));
        await db.update(outbox).set({ publicadoEn: new Date() }).where(eq(outbox.id, f.id));                 // solo si nadie falló
        repartidos++;
      } catch (e) {
        await db.update(outbox).set({ intentos: sql`${outbox.intentos} + 1`, ultimoError: String(e) }).where(eq(outbox.id, f.id));   // se reintenta
      }
    }
  }
  return repartidos;
}
// #endregion despachador
