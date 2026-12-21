import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { leerConfig } from '../../src/configuracion';
import { conectar } from '../../src/infraestructura/conexion';
import { cupones, platos, restaurantes } from '../../src/infraestructura/esquema';
import { CUPONES, PLATOS, RESTAURANTES } from '../../src/infraestructura/semilla';

/** Se ejecuta una vez antes de las pruebas: aplica las migraciones y carga los datos de ejemplo. */
export default async function prepararBase() {
  const db = conectar(leerConfig().DATABASE_URL);
  await migrate(db, { migrationsFolder: './drizzle' });
  await db.insert(restaurantes).values(RESTAURANTES).onConflictDoNothing();
  await db.insert(platos).values(PLATOS).onConflictDoNothing();
  await db.insert(cupones).values(CUPONES).onConflictDoNothing();
  await db.$client.end();
}
