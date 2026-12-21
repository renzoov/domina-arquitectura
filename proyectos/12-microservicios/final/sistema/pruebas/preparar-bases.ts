import { abrir, cerrar, preparar, urls } from '../src/bases';

/** Se ejecuta una vez antes de las pruebas: crea las bases que falten y vacía las bandejas de salida y los registros. */
export default async function prepararBases() {
  await preparar();
  const b = abrir(urls());
  await b.monolito.execute('truncate pedidos.outbox, cocina.outbox, registro.eventos, registro.posiciones, pedidos.seguimiento, cocina.filas_de_cocina');
  await b.reparto.execute('truncate reparto.outbox, registro.eventos');
  await cerrar(b);
}
