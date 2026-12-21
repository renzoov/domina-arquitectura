import type { Mensaje } from '@pedidos/contratos';
import { primaryKey, text, timestamp, type PgSchema } from 'drizzle-orm/pg-core';
import type { Sobre } from './bus';
import type { BaseDeDatos, Tx } from './db';
import { porEscribir } from '../dominio/por-escribir';
/** Lo que ya se atendió. Cada módulo tiene la suya, porque se escribe en la misma transacción que el efecto. */
export const tablaInbox = (esquema: PgSchema) => esquema.table('inbox', {
  consumidor: text('consumidor').notNull(),
  mensajeId: text('mensaje_id').notNull(),
  recibidoEn: timestamp('recibido_en', { withTimezone: true }).notNull().defaultNow(),
}, (t) => [primaryKey({ columns: [t.consumidor, t.mensajeId] })]);
export type Inbox = ReturnType<typeof tablaInbox>;

/** El efecto y la constancia de haberlo hecho, juntos. Si el mensaje llega otra vez, no pasa nada. */
export const conInbox = <M extends Mensaje>(db: BaseDeDatos, inbox: Inbox, consumidor: string, manejar: (tx: Tx, m: M) => Promise<void>) =>
  (_mensaje: M, _sobre: Sobre): Promise<void> => {
    // En una transacción, con `conReintento`: anota el id del mensaje para este consumidor y, solo si es nuevo, llama a `manejar`.
    void [db, inbox, consumidor, manejar];
    return porEscribir('conInbox');
  };
