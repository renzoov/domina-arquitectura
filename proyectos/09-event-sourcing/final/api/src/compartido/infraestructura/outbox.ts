import { EventoDeIntegracion } from '@pedidos/contratos';
import { and, eq, isNull, lt, sql } from 'drizzle-orm';
import { integer, jsonb, serial, text, timestamp, type PgSchema } from 'drizzle-orm/pg-core';
import { eventos } from '../registro/esquema';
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

/** Lo pendiente de todos los módulos, visto en el mismo instante: si está el efecto, también está la causa. */
const pendientes = (db: BaseDeDatos, bandejas: Record<string, Outbox>) => db.transaction(async (tx) => {
  const todos = [];
  for (const [modulo, outbox] of Object.entries(bandejas)) {
    const suyos = await tx.select().from(outbox).where(and(isNull(outbox.publicadoEn), lt(outbox.intentos, INTENTOS))).orderBy(outbox.id).limit(100);
    todos.push(...suyos.map((f) => ({ ...f, modulo, outbox })));
  }
  return todos.sort((a, b) => a.creadoEn.getTime() - b.creadoEn.getTime());
}, { isolationLevel: 'repeatable read', accessMode: 'read only' });

/** Copia un evento al registro común, que le da su número, y lo reparte. Un solo despachador numera, y siempre después de
 *  confirmado: quien lee el registro nunca se salta un número que todavía no se veía. */
export async function repartir(db: BaseDeDatos, bus: Bus, origen: string, evento: EventoDeIntegracion): Promise<void> {
  await db.insert(eventos).values({ origen, evento }).onConflictDoNothing();         // si se reintenta, ya está
  await bus.publicar(evento);
}

/** Devuelve cuántos repartió. */
export async function despacharOutbox(db: BaseDeDatos, bus: Bus, bandejas: Record<string, Outbox>): Promise<number> {
  let repartidos = 0;
  for (const { id, modulo, outbox, evento: dato } of await pendientes(db, bandejas)) {
    try {
      await repartir(db, bus, `${modulo}:${id}`, EventoDeIntegracion.parse(dato));
      await db.update(outbox).set({ publicadoEn: new Date() }).where(eq(outbox.id, id));                  // solo si nadie falló
      repartidos++;
    } catch (e) {
      await db.update(outbox).set({ intentos: sql`${outbox.intentos} + 1`, ultimoError: String(e) }).where(eq(outbox.id, id));   // se reintenta
    }
  }
  return repartidos;
}
// #endregion despachador
