import { EventoDeIntegracion } from '@pedidos/contratos';
import { and, asc, eq, isNull, lt, sql } from 'drizzle-orm';
import { integer, jsonb, serial, text, timestamp, type PgSchema } from 'drizzle-orm/pg-core';
import type { Bus } from './bus';
import type { BaseDeDatos, Db } from './db';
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
const INTENTOS = 10;

/** Reparte lo pendiente de cada módulo. Devuelve cuántos eventos repartió. */
export async function despacharOutbox(db: BaseDeDatos, bus: Bus, bandejas: Outbox[]): Promise<number> {
  // Falta: por cada bandeja, leer lo que no se publicó (en orden, y con menos de INTENTOS), publicarlo en el bus y marcarlo.
  // Si alguien falló, no se marca: suma un intento, guarda el error y queda para la próxima vuelta.
  void db; void bus; void bandejas; void INTENTOS;
  return 0;
}
