import { relations, sql } from 'drizzle-orm';
import { check, doublePrecision, integer, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';

// Un detalle: las tablas tienen la forma que le conviene a PostgreSQL, no la de las entidades.
// traducir-pedido.ts convierte de una a otra.

export const restaurantes = pgTable('restaurantes', {
  id: uuid('id').primaryKey().defaultRandom(),
  nombre: text('nombre').notNull(),
  abre: integer('abre').notNull(),       // minutos desde medianoche: 720 = 12:00
  cierra: integer('cierra').notNull(),
  minimoCentavos: integer('minimo_centavos').notNull(),
  latitud: doublePrecision('latitud').notNull(),
  longitud: doublePrecision('longitud').notNull(),
  minutosDePreparacion: integer('minutos_de_preparacion').notNull(),
});

export const platos = pgTable('platos', {
  id: uuid('id').primaryKey().defaultRandom(),
  restauranteId: uuid('restaurante_id').notNull().references(() => restaurantes.id),
  nombre: text('nombre').notNull(),
  precioCentavos: integer('precio_centavos').notNull(),
}, (t) => [check('precio_no_negativo', sql`${t.precioCentavos} >= 0`)]);

// #region tabla-pedidos
export const pedidos = pgTable('pedidos', {
  id: uuid('id').primaryKey(),           // el id lo pone la aplicación (GeneradorDeIds), no la base
  clienteId: uuid('cliente_id').notNull(),
  restauranteId: uuid('restaurante_id').notNull(),
  estado: text('estado').notNull(),
  totalCentavos: integer('total_centavos').notNull(),
  destinoLatitud: doublePrecision('destino_latitud').notNull(),
  destinoLongitud: doublePrecision('destino_longitud').notNull(),
  creadoEn: timestamp('creado_en').notNull().defaultNow(),
});
// #endregion tabla-pedidos

export const lineas = pgTable('lineas', {
  id: uuid('id').primaryKey().defaultRandom(),
  pedidoId: uuid('pedido_id').notNull().references(() => pedidos.id),
  platoId: uuid('plato_id').notNull(),
  nombre: text('nombre').notNull(),       // nombre y precio copiados del menú al hacer el pedido
  precioCentavos: integer('precio_centavos').notNull(),
  cantidad: integer('cantidad').notNull(),
}, (t) => [check('cantidad_positiva', sql`${t.cantidad} > 0`)]);

export const relacionesDeRestaurantes = relations(restaurantes, ({ many }) => ({ platos: many(platos) }));
export const relacionesDePlatos = relations(platos, ({ one }) => ({
  restaurante: one(restaurantes, { fields: [platos.restauranteId], references: [restaurantes.id] }),
}));
export const relacionesDePedidos = relations(pedidos, ({ many }) => ({ lineas: many(lineas) }));
export const relacionesDeLineas = relations(lineas, ({ one }) => ({
  pedido: one(pedidos, { fields: [lineas.pedidoId], references: [pedidos.id] }),
}));
