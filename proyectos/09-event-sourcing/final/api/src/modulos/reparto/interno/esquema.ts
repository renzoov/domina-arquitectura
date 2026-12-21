import type { ComandaListaV1 } from '@pedidos/contratos';
import { boolean, doublePrecision, jsonb, pgSchema, text, timestamp, uuid } from 'drizzle-orm/pg-core';
import type { z } from 'zod';
import { tablaOutbox } from '../../../compartido/infraestructura/outbox';

type ComandaLista = z.infer<typeof ComandaListaV1>;
export const reparto = pgSchema('reparto');
export const outbox = tablaOutbox(reparto);

export const repartidores = reparto.table('repartidores', {
  id: uuid('id').primaryKey(),
  nombre: text('nombre').notNull(),
  latitud: doublePrecision('latitud').notNull(),
  longitud: doublePrecision('longitud').notNull(),
  libre: boolean('libre').notNull().default(true),
});

export const entregas = reparto.table('entregas', {
  pedidoId: uuid('pedido_id').primaryKey(),
  restauranteId: uuid('restaurante_id').notNull(),
  clienteId: uuid('cliente_id').notNull(),
  origen: jsonb('origen').$type<ComandaLista['origen']>().notNull(),
  destino: jsonb('destino').$type<ComandaLista['destino']>().notNull(),
  repartidorId: uuid('repartidor_id').references(() => repartidores.id),      // null: sin asignar todavía
  completadaEn: timestamp('completada_en', { withTimezone: true }),
  creadaEn: timestamp('creada_en', { withTimezone: true }).notNull().defaultNow(),
});
