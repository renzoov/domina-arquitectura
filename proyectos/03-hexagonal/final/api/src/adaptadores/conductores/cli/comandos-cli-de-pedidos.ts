import { parseArgs } from 'node:util';
import { ErrorDeNegocio } from '../../../aplicacion/dominio/errores';
import type { GestionarPedidos } from '../../../aplicacion/puertos/entrada/gestionar-pedidos';

const USO = 'Uso: pedidos cancelar <pedidoId> --cliente <clienteId>';

// #region comandos-cli
/** Traduce argumentos a una llamada al puerto, y el resultado a un mensaje y un código de salida. */
export async function ejecutarCli(argv: string[], gestionar: GestionarPedidos): Promise<number> {
  const { positionals, values } = parseArgs({ args: argv, allowPositionals: true, strict: false, options: { cliente: { type: 'string' } } });
  const [comando, pedidoId] = positionals;
  if (comando !== 'cancelar' || !pedidoId || typeof values.cliente !== 'string') {
    console.error(USO);
    return 2;
  }
  try {
    await gestionar.cancelar(pedidoId, values.cliente);
    console.log(`Pedido ${pedidoId} cancelado`);
    return 0;
  } catch (e) {
    if (e instanceof ErrorDeNegocio) { console.error(e.message); return 1; }
    throw e;
  }
}
// #endregion comandos-cli
