import type { CancelarPedido } from './casos-de-uso/cancelar-pedido';
import type { RealizarPedido } from './casos-de-uso/realizar-pedido';
import type { GestionarPedidos, PeticionRealizar } from './puertos/entrada/gestionar-pedidos';

// #region gestion-de-pedidos
export class GestionDePedidos implements GestionarPedidos {
  constructor(
    private readonly realizarPedido: RealizarPedido,
    private readonly cancelarPedido: CancelarPedido,
  ) {}

  realizar(p: PeticionRealizar) { return this.realizarPedido.ejecutar(p); }
  cancelar(pedidoId: string, clienteId: string) { return this.cancelarPedido.ejecutar({ pedidoId, clienteId }); }
}
// #endregion gestion-de-pedidos
