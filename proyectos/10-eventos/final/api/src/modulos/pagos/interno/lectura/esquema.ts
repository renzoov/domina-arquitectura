import { index, integer, text, timestamp, uuid } from 'drizzle-orm/pg-core';
import { pagos } from '../infraestructura/esquema';

/** La lista de soporte: una fila por pago, para buscar sin recorrer todos los flujos. */
export const listaDePagos = pagos.table('lista', {
  pagoId: uuid('pago_id').primaryKey(),
  montoCentavos: integer('monto_centavos').notNull(),
  cobradoCentavos: integer('cobrado_centavos').notNull().default(0),
  devueltoCentavos: integer('devuelto_centavos').notNull().default(0),
  ultimo: text('ultimo').notNull(),
  actualizadoEn: timestamp('actualizado_en', { withTimezone: true }).notNull(),
}, (t) => [index('lista_por_fecha').on(t.actualizadoEn.desc())]);

// #region reembolsos-pendientes
/** Solo lo que falta: aparece al solicitarse y desaparece al terminar, bien o mal. */
export const reembolsosPendientes = pagos.table('reembolsos_pendientes', {
  pagoId: uuid('pago_id').primaryKey(),
  montoCentavos: integer('monto_centavos').notNull(),
  desde: timestamp('desde', { withTimezone: true }).notNull(),
});
// #endregion reembolsos-pendientes
