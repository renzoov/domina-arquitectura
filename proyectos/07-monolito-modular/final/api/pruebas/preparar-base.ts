import { migrarTodo } from '../scripts/migrar';
import { conectar } from '../src/compartido/infraestructura/db';
import { leerConfig } from '../src/configuracion';

/** Se ejecuta una vez antes de las pruebas: aplica las migraciones de cada módulo y vacía las bandejas de salida. */
export default async function prepararBase() {
  const db = conectar(leerConfig().DATABASE_URL);
  await migrarTodo(db);
  await db.execute('truncate pedidos.outbox, pagos.outbox, cocina.outbox, reparto.outbox');
  await db.$client.end();
}
