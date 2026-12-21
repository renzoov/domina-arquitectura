import type { Pedido } from '../../../aplicacion/dominio/pedido';
import type { Notificador } from '../../../aplicacion/puertos/salida/notificador';

// #region notificador-por-consola
export class NotificadorPorConsola implements Notificador {
  async avisarNuevoPedido(p: Pedido) { console.log(`[aviso] nuevo pedido ${p.id} para ${p.restauranteId}`); }
  async avisarCancelacion(p: Pedido) { console.log(`[aviso] pedido ${p.id} cancelado`); }
}
// #endregion notificador-por-consola
