import { bigserial, integer, jsonb, pgSchema, text, timestamp, unique } from 'drizzle-orm/pg-core';

export const pagos = pgSchema('pagos');

// #region tabla-eventos
/** La única tabla donde escribe Pagos. Solo se agrega: un disparador de la base rechaza cualquier update o delete. */
export const eventos = pagos.table('eventos', {
  posicion: bigserial('posicion', { mode: 'number' }).primaryKey(),        // el orden de todo el almacén
  flujo: text('flujo').notNull(),                                          // pago-…
  version: integer('version').notNull(),                                   // el orden dentro del flujo
  tipo: text('tipo').notNull(),
  datos: jsonb('datos').$type<Record<string, unknown>>().notNull(),
  metadatos: jsonb('metadatos').$type<Metadatos>().notNull().default({}),
  ocurrioEn: timestamp('ocurrio_en', { withTimezone: true }).notNull(),
}, (t) => [unique('un_evento_por_version').on(t.flujo, t.version)]);       // dos a la vez sobre el mismo pago: entra uno
// #endregion tabla-eventos

export interface Metadatos {
  /** La versión de la forma de los datos. Si falta, es la 1. */
  v?: number;
  /** El mensaje que lo provocó, para poder seguir la cadena. */
  causa?: string | null;
  profundidad?: number;
  /** Historia traída de otro sistema: ya se cobró y ya se avisó en su día. */
  importado?: true;
}
