import { index, jsonb, pgSchema, text, uuid } from 'drizzle-orm/pg-core';
import type { Promocion } from './tipos';

export const precios = pgSchema('precios');
export const promociones = precios.table('promociones', {
  id: uuid('id').primaryKey().defaultRandom(),
  restauranteId: uuid('restaurante_id').notNull(),
  nombre: text('nombre').notNull(),
  regla: jsonb('regla').$type<Promocion>().notNull(),
}, (t) => [index('promociones_por_restaurante').on(t.restauranteId)]);
