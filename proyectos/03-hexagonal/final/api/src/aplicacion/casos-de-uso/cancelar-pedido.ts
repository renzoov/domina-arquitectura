import { PedidoNoEncontrado } from '../dominio/errores';
import type { Notificador } from '../puertos/salida/notificador';
import type { RepositorioDePedidos } from '../puertos/salida/repositorio-de-pedidos';

// #region cancelar-pedido
export class CancelarPedido {
  constructor(private readonly pedidos: RepositorioDePedidos, private readonly notificador: Notificador) {}

  async ejecutar({ pedidoId, clienteId }: { pedidoId: string; clienteId: string }): Promise<void> {
    const pedido = await this.pedidos.buscarPorId(pedidoId);
    if (!pedido || pedido.clienteId !== clienteId) throw new PedidoNoEncontrado(pedidoId);
    pedido.cancelar();                       // la regla, en la entidad
    await this.pedidos.guardar(pedido);
    await this.notificador.avisarCancelacion(pedido);
  }
}
// #endregion cancelar-pedido
