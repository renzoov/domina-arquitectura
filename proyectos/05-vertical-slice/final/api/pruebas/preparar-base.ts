import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { leerConfig } from '../src/configuracion';
import { conectar } from '../src/infraestructura/db';

/** Se ejecuta una vez antes de las pruebas: aplica las migraciones. Los datos los siembra cada prueba. */
export default async function prepararBase() {
  const db = conectar(leerConfig().DATABASE_URL);
  await migrate(db, { migrationsFolder: './drizzle' });
  await db.$client.end();
}
