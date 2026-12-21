import { sql } from 'drizzle-orm';
import { integer, pgSchema, text, timestamp, uniqueIndex, uuid } from 'drizzle-orm/pg-core';
import { tablaOutbox } from '../../../compartido/infraestructura/outbox';
import type { MotivoDeRechazo } from './puertos/pasarela';

export const pagos = pgSchema('pagos');
export const outbox = tablaOutbox(pagos);

/** Cada intento de cobro. Un cliente puede probar con una tarjeta y después con otra: son dos intentos. */
export const intentos = pagos.table('intentos', {
  id: uuid('id').primaryKey(),
  pedidoId: uuid('pedido_id').notNull(),
  montoCentavos: integer('monto_centavos').notNull(),
  estado: text('estado').$type<'pendiente' | 'confirmado' | 'rechazado'>().notNull().default('pendiente'),
  motivo: text('motivo').$type<MotivoDeRechazo>(),
  referencia: text('referencia'),
  creadoEn: timestamp('creado_en', { withTimezone: true }).notNull().defaultNow(),
}, (t) => [uniqueIndex('un_intento_en_curso').on(t.pedidoId).where(sql`${t.estado} <> 'rechazado'`)]);

export const reembolsos = pagos.table('reembolsos', {
  pedidoId: uuid('pedido_id').primaryKey(),
  montoCentavos: integer('monto_centavos').notNull(),
  estado: text('estado').$type<'pendiente' | 'emitido'>().notNull().default('pendiente'),
});
