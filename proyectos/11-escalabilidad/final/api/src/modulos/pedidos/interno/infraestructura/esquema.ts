import { doublePrecision, index, integer, pgSchema, primaryKey, text, timestamp, uuid } from 'drizzle-orm/pg-core';
import { tablaInbox } from '../../../../compartido/infraestructura/inbox';
import { tablaOutbox } from '../../../../compartido/infraestructura/outbox';
import type { Paso } from '../dominio/saga-del-pedido';

export const esquemaPedidos = pgSchema('pedidos');
export const outbox = tablaOutbox(esquemaPedidos);
export const inbox = tablaInbox(esquemaPedidos);

// #region tabla-sagas
/** En qué va cada pedido. Está en una tabla porque un pedido tarda cuarenta minutos, y el servidor puede reiniciarse en cualquiera de ellos. */
export const sagas = esquemaPedidos.table('sagas', {
  pedidoId: uuid('pedido_id').primaryKey(),
  paso: text('paso').$type<Paso>().notNull(),
  intentos: integer('intentos').notNull().default(0),
  desde: timestamp('desde', { withTimezone: true }).notNull(),
  venceEn: timestamp('vence_en', { withTimezone: true }),
}, (t) => [index('sagas_por_vencer').on(t.venceEn)]);
// #endregion tabla-sagas

export const pedidos = esquemaPedidos.table('pedidos', {
  id: uuid('id').primaryKey(),
  clienteId: uuid('cliente_id').notNull(),
  restauranteId: uuid('restaurante_id').notNull(),          // solo el id: sin references a menu
  restaurante: text('restaurante').notNull(),               // copia del momento
  origenLatitud: doublePrecision('origen_latitud').notNull(),
  origenLongitud: doublePrecision('origen_longitud').notNull(),
  estado: text('estado').notNull(),
  calle: text('calle').notNull(),
  notas: text('notas'),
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

// #region intenciones
/** Una clave por cada vez que alguien quiso pedir. Se pueden borrar pasados unos días. */
export const intenciones = esquemaPedidos.table('intenciones', {
  clienteId: uuid('cliente_id').notNull(),
  clave: text('clave').notNull(),
  huella: text('huella').notNull(),                         // un resumen de lo que se pidió
  pedidoId: uuid('pedido_id').notNull(),
  totalCentavos: integer('total_centavos').notNull(),
  creadaEn: timestamp('creada_en', { withTimezone: true }).notNull().defaultNow(),
}, (t) => [primaryKey({ columns: [t.clienteId, t.clave] })]);
// #endregion intenciones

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
