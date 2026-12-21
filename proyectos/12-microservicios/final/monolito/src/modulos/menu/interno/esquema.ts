import { boolean, doublePrecision, integer, jsonb, pgSchema, text, uuid } from 'drizzle-orm/pg-core';
import type { Franja } from './horario';

// #region esquema
export const menu = pgSchema('menu');
export const restaurantes = menu.table('restaurantes', {
  id: uuid('id').primaryKey(),
  nombre: text('nombre').notNull(),
  zona: text('zona').notNull(),
  franjas: jsonb('franjas').$type<Franja[]>().notNull(),
  minimoCentavos: integer('minimo_centavos').notNull(),
  tarifaPorKmCentavos: integer('tarifa_por_km_centavos').notNull(),
  latitud: doublePrecision('latitud').notNull(),
  longitud: doublePrecision('longitud').notNull(),
  versionDeLaCarta: integer('version_de_la_carta').notNull().default(1),      // sube con cada cambio de un plato
});
export const platos = menu.table('platos', {
  id: uuid('id').primaryKey().defaultRandom(),
  restauranteId: uuid('restaurante_id').notNull().references(() => restaurantes.id),
  nombre: text('nombre').notNull(),
  precioCentavos: integer('precio_centavos').notNull(),
  disponible: boolean('disponible').notNull().default(true),
});
// #endregion esquema
