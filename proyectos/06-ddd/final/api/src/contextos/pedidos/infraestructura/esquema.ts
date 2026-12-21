import { doublePrecision, index, integer, pgTable, primaryKey, text, timestamp, uuid } from 'drizzle-orm/pg-core';

// Las tablas de Pedidos. No hay claves foráneas hacia Menú: son otro contexto. El nombre del restaurante se copia.
export const pedidos = pgTable('pedidos', {
  id: uuid('id').primaryKey(),
  clienteId: uuid('cliente_id').notNull(),
  restauranteId: uuid('restaurante_id').notNull(),
  estado: text('estado').notNull(),
  calle: text('calle').notNull(),
  latitud: doublePrecision('latitud').notNull(),
  longitud: doublePrecision('longitud').notNull(),
  envioCentavos: integer('envio_centavos').notNull(),
  descuentoCentavos: integer('descuento_centavos').notNull(),
  totalCentavos: integer('total_centavos').notNull(),
  pagadoCentavos: integer('pagado_centavos').notNull(),
  cupon: text('cupon'),
  version: integer('version').notNull(),
  creadoEn: timestamp('creado_en', { withTimezone: true }).notNull().defaultNow(),
}, (t) => [index('pedidos_por_cliente').on(t.clienteId, t.creadoEn.desc()), index('pedidos_por_restaurante').on(t.restauranteId, t.estado)]);

export const lineas = pgTable('lineas', {
  pedidoId: uuid('pedido_id').notNull().references(() => pedidos.id),
  platoId: uuid('plato_id').notNull(),
  nombre: text('nombre').notNull(),
  precioCentavos: integer('precio_centavos').notNull(),
  cantidad: integer('cantidad').notNull(),
}, (t) => [primaryKey({ columns: [t.pedidoId, t.platoId] })]);

export const cupones = pgTable('cupones', {
  codigo: text('codigo').primaryKey(),
  fijoCentavos: integer('fijo_centavos'),
  porcentaje: integer('porcentaje'),
  minimoCentavos: integer('minimo_centavos').notNull(),
  valeHasta: timestamp('vale_hasta', { withTimezone: true }).notNull(),
  restaurantes: uuid('restaurantes').array(),
});

// #region usos-de-cupon
/** «Un cupón por cliente» lo garantiza la clave primaria, no un agregado gigante con todos los pedidos del cliente. */
export const usosDeCupon = pgTable('usos_de_cupon', {
  codigo: text('codigo').notNull(),
  clienteId: uuid('cliente_id').notNull(),
  pedidoId: uuid('pedido_id').notNull(),
}, (t) => [primaryKey({ columns: [t.codigo, t.clienteId] })]);
// #endregion usos-de-cupon
