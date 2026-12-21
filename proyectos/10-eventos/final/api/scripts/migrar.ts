// pnpm --filter @pedidos/api db:migrar
import { pathToFileURL } from 'node:url';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { conectar, type BaseDeDatos } from '../src/compartido/infraestructura/db';
import { leerConfig } from '../src/configuracion';
import { ESQUEMAS } from './modulos';

// #region migrar
/** Cada módulo tiene sus migraciones y su propio registro, en su esquema. El orden entre módulos no importa: nadie apunta a las tablas de otro. */
export async function migrarTodo(db: BaseDeDatos) {
  for (const { nombre, carpeta } of ESQUEMAS) {
    await migrate(db, { migrationsFolder: `${carpeta}/migraciones`, migrationsSchema: nombre, migrationsTable: '__migraciones' });
  }
}
// #endregion migrar

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const db = conectar(leerConfig().DATABASE_URL);
  await migrarTodo(db);
  console.log(`Listo: ${ESQUEMAS.length} esquemas al día.`);
  await db.$client.end();
}
