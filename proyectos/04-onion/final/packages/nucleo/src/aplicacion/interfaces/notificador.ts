import type { Pedido } from '../../dominio/modelo/pedido';

// #region notificador
export interface Notificador {
  avisarNuevoPedido(pedido: Pedido): Promise<void>;
  avisarCancelacion(pedido: Pedido): Promise<void>;
}
// #endregion notificador
