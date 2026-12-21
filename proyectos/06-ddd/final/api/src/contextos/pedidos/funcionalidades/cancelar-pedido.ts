import { z } from 'zod';
import { PedidoId } from '../../../compartido/dominio/ids';
import { comando } from '../../../compartido/infraestructura/pipeline';
import type { DepsPedidos } from '../deps';
import { PedidoNoEncontrado } from '../dominio/errores';

const esquema = z.object({ pedidoId: z.uuid(), clienteId: z.uuid() });

// #region cancelar
export const cancelarPedido = comando('cancelar-pedido', esquema, async (p, { pedidos, reloj }: DepsPedidos): Promise<void> => {
  const pedido = await pedidos.obtener(PedidoId.desde(p.pedidoId));         // orquesta
  if (pedido.clienteId !== p.clienteId) throw new PedidoNoEncontrado();     // el pedido de otro no existe
  if (pedido.estado === 'cancelado') return;                                // pulsó dos veces
  pedido.cancelar('el cliente se arrepintió', reloj.ahora());               // el dominio decide
  await pedidos.guardar(pedido);                                            // orquesta: el pedido y sus eventos
});
// #endregion cancelar
