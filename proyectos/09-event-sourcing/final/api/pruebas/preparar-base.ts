import { migrarTodo } from '../scripts/migrar';
import { conectar } from '../src/compartido/infraestructura/db';
import { leerConfig } from '../src/configuracion';

/** Se ejecuta una vez antes de las pruebas: aplica las migraciones de cada módulo y vacía las bandejas de salida y el registro. */
export default async function prepararBase() {
  const db = conectar(leerConfig().DATABASE_URL);
  await migrarTodo(db);
  await db.execute('truncate pedidos.outbox, cocina.outbox, reparto.outbox, registro.eventos');
  await db.execute(`delete from registro.posiciones where nombre not like 'pagos-%'`);      // la historia de Pagos no se borra: se sigue donde quedó
  await db.$client.end();
}
