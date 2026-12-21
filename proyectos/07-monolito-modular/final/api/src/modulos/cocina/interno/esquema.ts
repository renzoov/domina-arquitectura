import type { PedidoAceptadoV1 } from '@pedidos/contratos';
import { boolean, jsonb, pgSchema, text, timestamp, uuid } from 'drizzle-orm/pg-core';
import { tablaOutbox } from '../../../compartido/infraestructura/outbox';

export const cocina = pgSchema('cocina');
export const outbox = tablaOutbox(cocina);

/** Lo que se copia de PedidoAceptado. */
export type Encargo = Pick<PedidoAceptadoV1, 'restauranteId' | 'clienteId' | 'lineas' | 'origen' | 'destino'>;

/** La bandeja donde cada pedido espera a que lleguen las dos cosas: qué preparar y que esté pagado. */
export const porPreparar = cocina.table('por_preparar', {
  pedidoId: uuid('pedido_id').primaryKey(),
  encargo: jsonb('encargo').$type<Encargo>(),
  pagado: boolean('pagado').notNull().default(false),
  cancelado: boolean('cancelado').notNull().default(false),
});

export const comandas = cocina.table('comandas', {
  pedidoId: uuid('pedido_id').primaryKey(),                  // una comanda por pedido
  restauranteId: uuid('restaurante_id').notNull(),
  encargo: jsonb('encargo').$type<Encargo>().notNull(),
  estado: text('estado').$type<'pendiente' | 'en_preparacion' | 'lista' | 'descartada'>().notNull().default('pendiente'),
  creadaEn: timestamp('creada_en', { withTimezone: true }).notNull().defaultNow(),
});
