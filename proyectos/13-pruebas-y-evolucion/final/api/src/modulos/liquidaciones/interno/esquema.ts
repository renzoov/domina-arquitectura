import { boolean, index, integer, jsonb, pgSchema, timestamp, uuid } from 'drizzle-orm/pg-core';
import type { Comision } from './dominio/comisiones';

export const liquidaciones = pgSchema('liquidaciones');
/** Una copia de lo que hace falta para liquidar. Se llena con eventos, que pueden llegar en cualquier orden. */
export const ventas = liquidaciones.table('ventas', {
  pedidoId: uuid('pedido_id').primaryKey(),
  restauranteId: uuid('restaurante_id'),
  totalCentavos: integer('total_centavos'),
  pagada: boolean('pagada').notNull().default(false),
  entregadaEn: timestamp('entregada_en', { withTimezone: true }),
}, (t) => [index('ventas_por_restaurante').on(t.restauranteId, t.entregadaEn)]);
export const acuerdos = liquidaciones.table('acuerdos', {
  restauranteId: uuid('restaurante_id').primaryKey(),
  comision: jsonb('comision').$type<Comision>().notNull(),
});
