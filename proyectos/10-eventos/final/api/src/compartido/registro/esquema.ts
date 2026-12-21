import type { Mensaje } from '@pedidos/contratos';
import { bigint, bigserial, jsonb, pgSchema, text, timestamp } from 'drizzle-orm/pg-core';

export const registro = pgSchema('registro');

// #region registro
/** Todos los mensajes que cruzaron entre módulos, en un solo orden. Es infraestructura: no pertenece a ningún módulo. */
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
