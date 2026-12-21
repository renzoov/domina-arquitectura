import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { leerConfiguracion } from '../../src/adaptadores/configuracion';
import { conectar } from '../../src/adaptadores/postgres/conexion';
import { platos, restaurantes } from '../../src/adaptadores/postgres/esquema';
import { PLATOS, RESTAURANTES } from '../../src/adaptadores/postgres/semilla';

/** Se ejecuta una vez antes de las pruebas: aplica las migraciones y carga los restaurantes de ejemplo. */
export default async function prepararBase() {
  const db = conectar(leerConfiguracion().DATABASE_URL);
  await migrate(db, { migrationsFolder: './drizzle' });
  await db.insert(restaurantes).values(RESTAURANTES).onConflictDoNothing();
  await db.insert(platos).values(PLATOS).onConflictDoNothing();
  await db.$client.end();
}
