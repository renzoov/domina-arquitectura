import type { PedidoAceptadoV1 } from '@pedidos/contratos';
import { boolean, integer, jsonb, pgSchema, serial, text, uuid } from 'drizzle-orm/pg-core';
import { tablaInbox } from '../../../compartido/infraestructura/inbox';
import { tablaOutbox } from '../../../compartido/infraestructura/outbox';
import type { EstadoDeLaComanda } from './dominio/comanda';

export const cocina = pgSchema('cocina');
export const outbox = tablaOutbox(cocina);
export const inbox = tablaInbox(cocina);

/** Lo que se copia de PedidoAceptado. */
export type Encargo = Pick<PedidoAceptadoV1, 'restauranteId' | 'clienteId' | 'lineas' | 'notas' | 'origen' | 'destino'>;

/** La bandeja donde cada pedido espera a que lleguen las dos cosas: qué preparar y que esté pagado. */
export const porPreparar = cocina.table('por_preparar', {
  pedidoId: uuid('pedido_id').primaryKey(),
  encargo: jsonb('encargo').$type<Encargo>(),
  pagado: boolean('pagado').notNull().default(false),
  cancelado: boolean('cancelado').notNull().default(false),
});

/** El modelo de escritura: lo que hace falta para decidir si una comanda puede avanzar. */
export const comandas = cocina.table('comandas', {
  id: uuid('id').primaryKey().defaultRandom(),
  numero: serial('numero').notNull(),
  pedidoId: uuid('pedido_id').notNull().unique(),
  restauranteId: uuid('restaurante_id').notNull(),
  encargo: jsonb('encargo').$type<Encargo>().notNull(),
  estado: text('estado').$type<EstadoDeLaComanda>().notNull().default('pendiente'),
  version: integer('version').notNull().default(1),
});
