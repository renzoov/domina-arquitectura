import { pgSchema, text, timestamp } from 'drizzle-orm/pg-core';

export const notificaciones = pgSchema('notificaciones');
/** Lo que ya se envió. La clave dice qué aviso es, así que el mismo no sale dos veces. */
export const enviados = notificaciones.table('enviados', {
  clave: text('clave').primaryKey(),
  enviadoEn: timestamp('enviado_en', { withTimezone: true }).notNull().defaultNow(),
});
