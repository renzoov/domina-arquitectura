import { pgSchema, text, timestamp, uuid } from 'drizzle-orm/pg-core';

export const notificaciones = pgSchema('notificaciones');
/** Lo que ya se envió. La clave dice qué aviso es, así que el mismo no sale dos veces. */
export const enviados = notificaciones.table('enviados', {
  clave: text('clave').primaryKey(),
  enviadoEn: timestamp('enviado_en', { withTimezone: true }).notNull().defaultNow(),
});
/** De quién es cada pedido. Pagos no lo sabe, así que su evento no lo trae: se anota al enterarse del pedido. */
export const clientes = notificaciones.table('clientes', { pedidoId: uuid('pedido_id').primaryKey(), clienteId: uuid('cliente_id').notNull() });
/** En modo sombra: lo que se habría enviado. Con la misma clave se compara con lo que envió el sistema anterior. */
export const sombra = notificaciones.table('sombra', { clave: text('clave').primaryKey(), clienteId: uuid('cliente_id').notNull(), texto: text('texto').notNull() });
