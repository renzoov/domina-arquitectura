import { fileURLToPath } from 'node:url';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import pg from 'pg';
import { conectar, type BaseDeDatos } from './db';

const REGISTRO = { nombre: 'registro', carpeta: fileURLToPath(new URL('../migraciones', import.meta.url)) };

// #region migrar
/** Las tablas comunes y las de este servicio, en su base. Migrar uno no toca a los demás, así que cada uno se despliega cuando quiere. */
export async function migrar(db: BaseDeDatos, ...esquemas: { nombre: string; carpeta: string }[]): Promise<void> {
  for (const { nombre, carpeta } of [REGISTRO, ...esquemas]) {
    await migrate(db, { migrationsFolder: carpeta, migrationsSchema: nombre, migrationsTable: '__migraciones' });
  }
}
// #endregion migrar

/** Para desarrollar y probar: la base de cada servicio se llama como la principal, con un sufijo. */
export function urlDe(sufijo = '', principal = process.env.DATABASE_URL ?? 'postgres://admin:admin@localhost:5432/pedidos_local'): string {
  const u = new URL(principal);
  u.pathname += sufijo && `_${sufijo}`;
  return u.toString();
}

export async function crearSiFalta(url: string): Promise<void> {
  const u = new URL(url), nombre = u.pathname.slice(1);
  u.pathname = '/postgres';
  const cliente = new pg.Client(u.toString());
  await cliente.connect();
  const { rowCount } = await cliente.query('select 1 from pg_database where datname = $1', [nombre]);
  if (!rowCount) await cliente.query(`create database ${cliente.escapeIdentifier(nombre)}`);
  await cliente.end();
}

/** La base de un servicio, creada y con sus tablas. Para probarlo solo. */
export async function baseDePrueba(esquema: { nombre: string; carpeta: string }): Promise<BaseDeDatos> {
  const url = urlDe(esquema.nombre);
  await crearSiFalta(url);
  const db = conectar(url, 5);
  await migrar(db, esquema);
  return db;
}
