import { doublePrecision, index, integer, pgSchema, primaryKey, text, timestamp, uuid } from 'drizzle-orm/pg-core';
import { tablaOutbox } from '../../../../compartido/infraestructura/outbox';

export const esquemaPedidos = pgSchema('pedidos');
export const outbox = tablaOutbox(esquemaPedidos);

export const pedidos = esquemaPedidos.table('pedidos', {
  id: uuid('id').primaryKey(),
  clienteId: uuid('cliente_id').notNull(),
  restauranteId: uuid('restaurante_id').notNull(),          // solo el id: sin references a menu
  restaurante: text('restaurante').notNull(),               // copia del momento
  origenLatitud: doublePrecision('origen_latitud').notNull(),
  origenLongitud: doublePrecision('origen_longitud').notNull(),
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

// #region lineas
export const lineas = esquemaPedidos.table('lineas', {
  pedidoId: uuid('pedido_id').notNull().references(() => pedidos.id),   // ✓ dentro del módulo
  platoId: uuid('plato_id').notNull(),                                   // solo el id: sin references a menu
  nombre: text('nombre').notNull(),                                      // copia del momento
  precioCentavos: integer('precio_centavos').notNull(),                  // copia del momento
  cantidad: integer('cantidad').notNull(),
}, (t) => [primaryKey({ columns: [t.pedidoId, t.platoId] })]);
// #endregion lineas

export const cupones = esquemaPedidos.table('cupones', {
  codigo: text('codigo').primaryKey(),
  fijoCentavos: integer('fijo_centavos'),
  porcentaje: integer('porcentaje'),
  minimoCentavos: integer('minimo_centavos').notNull(),
  valeHasta: timestamp('vale_hasta', { withTimezone: true }).notNull(),
  restaurantes: uuid('restaurantes').array(),
});
export const usosDeCupon = esquemaPedidos.table('usos_de_cupon', {
  codigo: text('codigo').notNull(),
  clienteId: uuid('cliente_id').notNull(),
  pedidoId: uuid('pedido_id').notNull(),
}, (t) => [primaryKey({ columns: [t.codigo, t.clienteId] })]);

// #region vista
/** Lo que Pedidos necesita saber de otros módulos para mostrar «Mis pedidos». Se llena con sus eventos. */
export const seguimiento = esquemaPedidos.table('seguimiento', {
  pedidoId: uuid('pedido_id').primaryKey(),
  pago: text('pago').$type<'sin_pagar' | 'en_proceso' | 'pagado' | 'rechazado'>().notNull().default('sin_pagar'),
  entrega: text('entrega').$type<'en_camino' | 'entregado'>(),
  repartidor: text('repartidor'),
});
// #endregion vista
