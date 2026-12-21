// Una base de verdad para las pruebas de integración, y transacciones que se deshacen al terminar
// cada prueba: así no quedan datos ni hay que vaciar tablas.
import { leerConfiguracion } from '../../src/adaptadores/configuracion';
import { conectar, type Db } from '../../src/adaptadores/postgres/conexion';

export const db = conectar(leerConfiguracion().DATABASE_URL);

const DESHACER = Symbol('deshacer');
const pendientes = new Map<Db, () => void>();

// #region transaccion-de-prueba
/** Abre una transacción y la deja abierta hasta que llames a deshacer(tx). */
export function abrirTransaccionDePrueba(): Promise<Db> {
  return new Promise((abierta) => {
    db.transaction(async (tx) => {
      await new Promise<void>((terminar) => { pendientes.set(tx, terminar); abierta(tx); });
      throw DESHACER;                         // lanzar dentro de la transacción la deshace
    }).catch((e) => { if (e !== DESHACER) throw e; });
  });
}

export async function deshacer(tx: Db) {
  pendientes.get(tx)?.();
  pendientes.delete(tx);
  await new Promise((r) => setTimeout(r, 0));   // deja que termine el ROLLBACK
}
// #endregion transaccion-de-prueba
