import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { conectar } from '../src/compartido/infraestructura/db';
import { outbox } from '../src/compartido/infraestructura/esquema';
import { leerConfig } from '../src/configuracion';

/** Se ejecuta una vez antes de las pruebas: aplica las migraciones y vacía la bandeja de salida. */
export default async function prepararBase() {
  const db = conectar(leerConfig().DATABASE_URL);
  await migrate(db, { migrationsFolder: './drizzle' });
  await db.delete(outbox);
  await db.$client.end();
}
