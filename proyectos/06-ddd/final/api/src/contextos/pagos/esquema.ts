import { integer, pgTable, text, uuid } from 'drizzle-orm/pg-core';

// Un cobro y, a lo sumo, un reembolso por pedido: la clave primaria hace que repetir no cobre dos veces.
export const cobros = pgTable('cobros', {
  pedidoId: uuid('pedido_id').primaryKey(),
  montoCentavos: integer('monto_centavos').notNull(),
  estado: text('estado').$type<'pendiente' | 'cobrado' | 'rechazado'>().notNull().default('pendiente'),
  referencia: text('referencia'),
});
export const reembolsos = pgTable('reembolsos', {
  pedidoId: uuid('pedido_id').primaryKey(),
  montoCentavos: integer('monto_centavos').notNull(),
  estado: text('estado').$type<'pendiente' | 'emitido'>().notNull().default('pendiente'),
});
