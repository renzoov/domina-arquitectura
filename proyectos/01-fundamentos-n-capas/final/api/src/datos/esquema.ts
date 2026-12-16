import { relations, sql } from 'drizzle-orm';
import { check, integer, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';

// #region esquema
export const restaurantes = pgTable('restaurantes', {
  id: uuid('id').primaryKey().defaultRandom(),
  nombre: text('nombre').notNull(),
  abre: integer('abre').notNull(),       // minutos desde medianoche: 720 = 12:00
  cierra: integer('cierra').notNull(),
  minimoDeCompra: integer('minimo_de_compra').notNull(),   // en centavos
});

export const platos = pgTable('platos', {
  id: uuid('id').primaryKey().defaultRandom(),
  restauranteId: uuid('restaurante_id').notNull().references(() => restaurantes.id),
  nombre: text('nombre').notNull(),
  precio: integer('precio').notNull(),   // en centavos
}, (t) => [check('precio_no_negativo', sql`${t.precio} >= 0`)]);

export const pedidos = pgTable('pedidos', {
  id: uuid('id').primaryKey().defaultRandom(),
  clienteId: uuid('cliente_id').notNull(),
  restauranteId: uuid('restaurante_id').notNull().references(() => restaurantes.id),
  estado: text('estado').notNull(),
  total: integer('total').notNull(),
  creadoEn: timestamp('creado_en').defaultNow().notNull(),
});

export const lineasDePedido = pgTable('lineas_de_pedido', {
  id: uuid('id').primaryKey().defaultRandom(),
  pedidoId: uuid('pedido_id').notNull().references(() => pedidos.id),
  plato: text('plato').notNull(),        // nombre y precio copiados del menú al hacer el pedido
  precio: integer('precio').notNull(),
  cantidad: integer('cantidad').notNull(),
}, (t) => [check('cantidad_positiva', sql`${t.cantidad} > 0`)]);
// #endregion esquema

export const relacionesDePedidos = relations(pedidos, ({ many }) => ({ lineas: many(lineasDePedido) }));
export const relacionesDeLineas = relations(lineasDePedido, ({ one }) => ({
  pedido: one(pedidos, { fields: [lineasDePedido.pedidoId], references: [pedidos.id] }),
}));
