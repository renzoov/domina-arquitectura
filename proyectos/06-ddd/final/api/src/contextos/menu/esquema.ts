import { boolean, doublePrecision, integer, jsonb, pgTable, text, uuid } from 'drizzle-orm/pg-core';

export const restaurantes = pgTable('restaurantes', {
  id: uuid('id').primaryKey(),
  nombre: text('nombre').notNull(),
  zona: text('zona').notNull(),
  /** dia: 0 es domingo. Minutos desde las 00:00. Si cierra antes de abrir, cierra al día siguiente. */
  franjas: jsonb('franjas').$type<{ dia: number; abre: number; cierra: number }[]>().notNull(),
  minimoCentavos: integer('minimo_centavos').notNull(),
  tarifaPorKmCentavos: integer('tarifa_por_km_centavos').notNull(),
  latitud: doublePrecision('latitud').notNull(),
  longitud: doublePrecision('longitud').notNull(),
});

export const platos = pgTable('platos', {
  id: uuid('id').primaryKey(),
  restauranteId: uuid('restaurante_id').notNull().references(() => restaurantes.id),
  nombre: text('nombre').notNull(),
  precioCentavos: integer('precio_centavos').notNull(),
  agotado: boolean('agotado').notNull().default(false),
});
