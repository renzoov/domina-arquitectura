import { jsonb, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';

export const comandas = pgTable('comandas', {
  id: uuid('id').primaryKey().defaultRandom(),
  pedidoId: uuid('pedido_id').notNull().unique(),      // una comanda por pedido, aunque el evento llegue dos veces
  restauranteId: uuid('restaurante_id').notNull(),
  platos: jsonb('platos').$type<{ nombre: string; cantidad: number }[]>().notNull(),
  estado: text('estado').$type<'por_preparar' | 'en_preparacion' | 'lista' | 'descartada'>().notNull().default('por_preparar'),
  creadaEn: timestamp('creada_en', { withTimezone: true }).notNull().defaultNow(),
});
