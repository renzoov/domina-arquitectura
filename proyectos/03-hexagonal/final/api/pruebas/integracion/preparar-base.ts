import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { conectar } from '../../src/adaptadores/conducidos/postgres/conexion';
import { platos, restaurantes } from '../../src/adaptadores/conducidos/postgres/esquema';
import { PLATOS, RESTAURANTES } from '../../src/adaptadores/conducidos/postgres/semilla';
import { leerConfig } from '../../src/arranque/configuracion';

/** Se ejecuta una vez antes de las pruebas: aplica las migraciones y carga los restaurantes de ejemplo. */
export default async function prepararBase() {
  const db = conectar(leerConfig().DATABASE_URL);
  await migrate(db, { migrationsFolder: './drizzle' });
  await db.insert(restaurantes).values(RESTAURANTES).onConflictDoNothing();
  await db.insert(platos).values(PLATOS).onConflictDoNothing();
  await db.$client.end();
}
