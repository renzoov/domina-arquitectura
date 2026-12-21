import { drizzle } from 'drizzle-orm/node-postgres';
import pg from 'pg';
import * as esquema from './esquema';

/** Abre un pool de conexiones. El pool no se conecta hasta la primera consulta. */
export function conectar(url: string) {
  return drizzle(new pg.Pool({ connectionString: url }), { schema: esquema });
}

export type BaseDeDatos = ReturnType<typeof conectar>;
/** Lo que reciben los adaptadores: la base o una transacción abierta, que se usan igual. */
export type Db = BaseDeDatos | Parameters<Parameters<BaseDeDatos['transaction']>[0]>[0];
