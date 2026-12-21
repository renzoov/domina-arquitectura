import { boolean, index, integer, jsonb, text, timestamp, uuid } from 'drizzle-orm/pg-core';
import { esquemaPedidos } from '../infraestructura/esquema';

export type NombreDePaso = 'recibido' | 'aceptado' | 'en_cocina' | 'listo' | 'en_camino' | 'entregado';
export interface Paso { nombre: NombreDePaso; en: string }

// #region seguimiento
/** Otro modelo de lectura, con otra forma: la línea de tiempo que ve el cliente. */
export const seguimiento = esquemaPedidos.table('seguimiento', {
  pedidoId: uuid('pedido_id').primaryKey(),
  clienteId: uuid('cliente_id').notNull(),
  restaurante: text('restaurante').notNull(),
  platos: text('platos').array().notNull(),
  envioCentavos: integer('envio_centavos').notNull(),
  descuentoCentavos: integer('descuento_centavos').notNull(),
  totalCentavos: integer('total_centavos').notNull(),
  pasos: jsonb('pasos').$type<Paso[]>().notNull(),
  pago: text('pago', { enum: ['sin_pagar', 'en_proceso', 'pagado', 'rechazado', 'por_devolver', 'devuelto'] }).notNull().default('sin_pagar'),
  cierre: text('cierre', { enum: ['cancelado', 'rechazado'] }),
  cancelando: boolean('cancelando').notNull().default(false),
  estimadoPara: timestamp('estimado_para', { withTimezone: true }),
  repartidor: text('repartidor'),
  version: integer('version').notNull().default(1),            // sube con cada cambio: quien mira en vivo descarta lo viejo
  realizadoEn: timestamp('realizado_en', { withTimezone: true }).notNull(),
}, (t) => [index('seguimiento_por_cliente').on(t.clienteId, t.realizadoEn.desc())]);
// #endregion seguimiento
export type FilaDeSeguimiento = typeof seguimiento.$inferSelect;
