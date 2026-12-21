import type { Pedido } from '@pedidos/nucleo/modelo';
import type { Notificador } from '@pedidos/nucleo';

// #region notificador-por-consola
export class NotificadorPorConsola implements Notificador {
  async avisarNuevoPedido(p: Pedido) { console.log(`[aviso] nuevo pedido ${p.id} para ${p.restauranteId}`); }
  async avisarCancelacion(p: Pedido) { console.log(`[aviso] pedido ${p.id} cancelado`); }
}
// #endregion notificador-por-consola
