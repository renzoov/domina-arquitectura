import { NoEsTuPedido, PedidoNoEncontrado } from './errores';
import type { Notificador, RepositorioDePedidos } from './puertos';

export interface PeticionCancelar { pedidoId: string; clienteId: string; }

// #region cancelar-pedido
export class CancelarPedido {
  constructor(
    private readonly pedidos: RepositorioDePedidos,
    private readonly notificador: Notificador,
  ) {}

  async ejecutar({ pedidoId, clienteId }: PeticionCancelar): Promise<void> {
    const pedido = await this.pedidos.buscarPorId(pedidoId);
    if (!pedido) throw new PedidoNoEncontrado(pedidoId);
    if (pedido.clienteId !== clienteId) throw new NoEsTuPedido(pedidoId);

    pedido.cancelar();                                          // NoSePuedeCancelar si ya no está pendiente
    await this.pedidos.guardar(pedido);
    await this.notificador.avisarRestaurante(pedido.restauranteId, `El pedido ${pedido.id} fue cancelado`);
  }
}
// #endregion cancelar-pedido
