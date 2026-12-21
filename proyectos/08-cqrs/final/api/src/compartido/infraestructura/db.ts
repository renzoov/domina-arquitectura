import { drizzle } from 'drizzle-orm/node-postgres';
import pg from 'pg';

/** Abre un pool de conexiones. No se conecta hasta la primera consulta. No conoce las tablas: son de cada contexto. */
export const conectar = (url: string) => drizzle(new pg.Pool({ connectionString: url }));

export type BaseDeDatos = ReturnType<typeof conectar>;
export type Tx = Parameters<Parameters<BaseDeDatos['transaction']>[0]>[0];
/** La base o una transacción abierta: se usan igual. */
export type Db = BaseDeDatos | Tx;
