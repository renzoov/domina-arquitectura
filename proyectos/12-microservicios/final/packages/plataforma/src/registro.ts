import type { Mensaje } from '@pedidos/contratos';
import { bigint, bigserial, jsonb, pgSchema, text, timestamp } from 'drizzle-orm/pg-core';

export const registro = pgSchema('registro');

// #region registro
/** Los mensajes que este servicio publicó, y los de otros que decidió guardar, en un solo orden. Cada servicio tiene el suyo. */
export const eventos = registro.table('eventos', {
  numero: bigserial('numero', { mode: 'number' }).primaryKey(),
  origen: text('origen').notNull().unique(),                     // «pagos:27»: su lugar en el outbox del módulo
  causa: text('causa'),                                          // el origen del que lo provocó
  evento: jsonb('evento').$type<Mensaje>().notNull(),
  registradoEn: timestamp('registrado_en', { withTimezone: true }).notNull().defaultNow(),
});
/** El separador de cada lector: hasta qué número llegó. */
export const posiciones = registro.table('posiciones', {
  nombre: text('nombre').primaryKey(),
  numero: bigint('numero', { mode: 'number' }).notNull(),
});
// #endregion registro
