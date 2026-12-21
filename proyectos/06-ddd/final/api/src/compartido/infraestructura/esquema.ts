import { integer, jsonb, pgTable, serial, text, timestamp } from 'drizzle-orm/pg-core';

/** Los eventos por publicar. Se escriben en la misma transacción que el cambio que cuentan. */
export const outbox = pgTable('outbox', {
  id: serial('id').primaryKey(),
  tipo: text('tipo').notNull(),
  datos: jsonb('datos').notNull(),
  intentos: integer('intentos').notNull().default(0),
  creadoEn: timestamp('creado_en', { withTimezone: true }).notNull().defaultNow(),
  publicadoEn: timestamp('publicado_en', { withTimezone: true }),
});
