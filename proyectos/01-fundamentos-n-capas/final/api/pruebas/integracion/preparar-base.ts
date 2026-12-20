import { drizzle } from 'drizzle-orm/node-postgres';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import pg from 'pg';
import { leerConfiguracion } from '../../src/compartido/configuracion';
import { platos, restaurantes } from '../../src/datos/esquema';
import { PLATOS, RESTAURANTES } from '../../src/datos/semilla';

/** Se ejecuta una vez antes de las pruebas: aplica las migraciones y carga los restaurantes de ejemplo. */
export default async function prepararBase() {
  const pool = new pg.Pool({ connectionString: leerConfiguracion().DATABASE_URL });
  const db = drizzle(pool);
  await migrate(db, { migrationsFolder: './drizzle' });
  await db.insert(restaurantes).values(RESTAURANTES).onConflictDoNothing();
  await db.insert(platos).values(PLATOS).onConflictDoNothing();
  await pool.end();
}
