import { relations, sql } from 'drizzle-orm';
import { check, doublePrecision, index, integer, pgTable, primaryKey, text, timestamp, uuid } from 'drizzle-orm/pg-core';

// Las tablas las comparten todas las rebanadas. Las consultas, no: cada una escribe la suya.

export const restaurantes = pgTable('restaurantes', {
  id: uuid('id').primaryKey().defaultRandom(),
  nombre: text('nombre').notNull(),
  abre: integer('abre').notNull(),       // minutos desde medianoche: 720 = 12:00
  cierra: integer('cierra').notNull(),
  minimoCentavos: integer('minimo_centavos').notNull(),
  latitud: doublePrecision('latitud').notNull(),
  longitud: doublePrecision('longitud').notNull(),
  minutosDePreparacion: integer('minutos_de_preparacion').notNull(),
  tarifaPorKmCentavos: integer('tarifa_por_km_centavos').notNull(),
});

export const platos = pgTable('platos', {
  id: uuid('id').primaryKey().defaultRandom(),
  restauranteId: uuid('restaurante_id').notNull().references(() => restaurantes.id),
  nombre: text('nombre').notNull(),
  precioCentavos: integer('precio_centavos').notNull(),
}, (t) => [check('precio_no_negativo', sql`${t.precioCentavos} >= 0`)]);

// #region tabla-pedidos
export const pedidos = pgTable('pedidos', {
  id: uuid('id').primaryKey(),           // el id lo pone la rebanada que lo crea, no la base
  clienteId: uuid('cliente_id').notNull(),
  restauranteId: uuid('restaurante_id').notNull().references(() => restaurantes.id),
  estado: text('estado').notNull(),
  subtotalCentavos: integer('subtotal_centavos').notNull(),
  envioCentavos: integer('envio_centavos').notNull(),
  descuentoCentavos: integer('descuento_centavos').notNull().default(0),
  totalCentavos: integer('total_centavos').notNull(),
  destinoLatitud: doublePrecision('destino_latitud').notNull(),
  destinoLongitud: doublePrecision('destino_longitud').notNull(),
  version: integer('version').notNull().default(1),       // sube con cada cambio: detecta que alguien se adelantó
  creadoEn: timestamp('creado_en', { withTimezone: true }).notNull().defaultNow(),
}, (t) => [index('pedidos_por_cliente').on(t.clienteId, t.creadoEn.desc())]);   // lo necesita listar-pedidos
// #endregion tabla-pedidos

export const lineas = pgTable('lineas', {
  id: uuid('id').primaryKey().defaultRandom(),
  pedidoId: uuid('pedido_id').notNull().references(() => pedidos.id),
  platoId: uuid('plato_id').notNull(),
  nombre: text('nombre').notNull(),       // nombre y precio copiados del menú al hacer el pedido
  precioCentavos: integer('precio_centavos').notNull(),
  cantidad: integer('cantidad').notNull(),
}, (t) => [check('cantidad_positiva', sql`${t.cantidad} > 0`)]);

// #region tablas-cupones
export const cupones = pgTable('cupones', {
  codigo: text('codigo').primaryKey(),
  descuentoCentavos: integer('descuento_centavos').notNull(),
  minimoCentavos: integer('minimo_centavos').notNull(),
  valeHasta: timestamp('vale_hasta', { withTimezone: true }).notNull(),
});

export const usosDeCupon = pgTable('usos_de_cupon', {
  codigo: text('codigo').notNull().references(() => cupones.codigo),
  clienteId: uuid('cliente_id').notNull(),
  pedidoId: uuid('pedido_id').notNull().references(() => pedidos.id),
  usadoEn: timestamp('usado_en', { withTimezone: true }).notNull().defaultNow(),
}, (t) => [primaryKey({ columns: [t.codigo, t.clienteId] })]);   // una vez por cliente: la red de seguridad de la regla
// #endregion tablas-cupones

export const relacionesDeRestaurantes = relations(restaurantes, ({ many }) => ({ platos: many(platos) }));
export const relacionesDePlatos = relations(platos, ({ one }) => ({
  restaurante: one(restaurantes, { fields: [platos.restauranteId], references: [restaurantes.id] }),
}));
export const relacionesDePedidos = relations(pedidos, ({ many, one }) => ({
  lineas: many(lineas),
  restaurante: one(restaurantes, { fields: [pedidos.restauranteId], references: [restaurantes.id] }),
}));
export const relacionesDeLineas = relations(lineas, ({ one }) => ({
  pedido: one(pedidos, { fields: [lineas.pedidoId], references: [pedidos.id] }),
}));
