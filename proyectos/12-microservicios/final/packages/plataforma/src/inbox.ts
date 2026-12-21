import type { Mensaje } from '@pedidos/contratos';
import { primaryKey, text, timestamp, type PgSchema } from 'drizzle-orm/pg-core';
import type { Sobre } from './bus';
import type { BaseDeDatos, Tx } from './db';
import { conReintento } from './pipeline';

// #region inbox
/** Lo que ya se atendió. Cada módulo tiene la suya, porque se escribe en la misma transacción que el efecto. */
export const tablaInbox = (esquema: PgSchema) => esquema.table('inbox', {
  consumidor: text('consumidor').notNull(),
  mensajeId: text('mensaje_id').notNull(),
  recibidoEn: timestamp('recibido_en', { withTimezone: true }).notNull().defaultNow(),
}, (t) => [primaryKey({ columns: [t.consumidor, t.mensajeId] })]);
export type Inbox = ReturnType<typeof tablaInbox>;

/** El efecto y la constancia de haberlo hecho, juntos. Si el mensaje llega otra vez, no pasa nada. */
export const conInbox = <M extends Mensaje>(db: BaseDeDatos, inbox: Inbox, consumidor: string, manejar: (tx: Tx, m: M) => Promise<void>) =>
  (mensaje: M, { id }: Sobre): Promise<void> => conReintento(() => db.transaction(async (tx) => {
    const nuevo = await tx.insert(inbox).values({ consumidor, mensajeId: id }).onConflictDoNothing().returning();
    if (nuevo.length > 0) await manejar(tx, mensaje);
  }));
// #endregion inbox
