import { parseArgs } from 'node:util';
import { type CancelarPedido, ErrorDeNegocio } from '@pedidos/nucleo';

const USO = 'Uso: pedidos cancelar <pedidoId> --cliente <clienteId>';

// #region comandos-cli
/** Traduce argumentos a una llamada al núcleo, y el resultado a un mensaje y un código de salida. */
export async function ejecutarCli(argv: string[], cancelar: Pick<CancelarPedido, 'ejecutar'>): Promise<number> {
  const { positionals, values } = parseArgs({ args: argv, allowPositionals: true, strict: false, options: { cliente: { type: 'string' } } });
  const [comando, pedidoId] = positionals;
  if (comando !== 'cancelar' || !pedidoId || typeof values.cliente !== 'string') {
    console.error(USO);
    return 2;
  }
  try {
    await cancelar.ejecutar({ pedidoId, clienteId: values.cliente });
    console.log(`Pedido ${pedidoId} cancelado`);
    return 0;
  } catch (e) {
    if (e instanceof ErrorDeNegocio) { console.error(e.message); return 1; }
    throw e;
  }
}
// #endregion comandos-cli
