import { drizzle } from 'drizzle-orm/node-postgres';
import pg from 'pg';

// #region pool
/** Abre un pool. No se conecta hasta la primera consulta. No conoce las tablas: son de cada módulo.
 *  El máximo es por copia: con tres copias y diez conexiones, la base atiende treinta. */
export const conectar = (url: string, maximo = 10) => {
  const pool = new pg.Pool({ connectionString: url, max: maximo, idleTimeoutMillis: 30_000, connectionTimeoutMillis: 2_000 });      // mejor fallar rápido que esperar para siempre
  pool.on('error', (e) => console.error('[base] se perdió una conexión', e.message));      // sin esto, un corte derriba el proceso
  return drizzle(pool);
};
// #endregion pool

export type BaseDeDatos = ReturnType<typeof conectar>;
export type Tx = Parameters<Parameters<BaseDeDatos['transaction']>[0]>[0];
/** La base o una transacción abierta: se usan igual. */
export type Db = BaseDeDatos | Tx;

/** La base no contestó. Es distinto de que haya dicho que no. */
export function esErrorDeConexion(e: unknown): boolean {
  if (!(e instanceof Error)) return false;
  const codigo = (e as { code?: string }).code ?? '';
  return ['ECONNREFUSED', 'ECONNRESET', 'ENOTFOUND', 'ETIMEDOUT', '57P01', '57P02', '57P03', '53300'].includes(codigo)
    || /timeout exceeded when trying to connect|Connection terminated/.test(e.message) || esErrorDeConexion(e.cause);
}
