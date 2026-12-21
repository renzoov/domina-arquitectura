import { index, text, timestamp, uuid } from 'drizzle-orm/pg-core';
import { cocina } from '../esquema';

// #region filas-de-cocina
/** El modelo de lectura: una fila es una tarjeta de la pantalla. Se puede borrar entera y volver a llenar. */
export const filasDeCocina = cocina.table('filas_de_cocina', {
  comandaId: uuid('comanda_id').primaryKey(),
  pedidoId: uuid('pedido_id').notNull(),
  codigo: text('codigo').notNull(),                        // A-27
  restauranteId: uuid('restaurante_id').notNull(),
  platos: text('platos').array().notNull(),                // ['2× Pizza napolitana', '1× Limonada']
  notas: text('notas'),
  estado: text('estado', { enum: ['pendiente', 'aceptada', 'en_preparacion', 'lista', 'retirada'] }).notNull(),
  recibidaEn: timestamp('recibida_en', { withTimezone: true }).notNull(),
  repartidor: text('repartidor'),                          // lo sabe Reparto
}, (t) => [index('filas_cocina_por_restaurante').on(t.restauranteId, t.estado), index('filas_cocina_por_pedido').on(t.pedidoId)]);
// #endregion filas-de-cocina
export type FilaDeCocina = typeof filasDeCocina.$inferSelect;
