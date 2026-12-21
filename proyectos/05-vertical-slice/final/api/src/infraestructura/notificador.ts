export interface Notificador {
  avisarNuevoPedido(pedidoId: string, restauranteId: string): Promise<void>;
  avisarCancelacion(pedidoId: string, restauranteId: string): Promise<void>;
}

/** Por consola. Para enviar correos de verdad, escribe otro con las mismas dos funciones. */
export const notificadorPorConsola: Notificador = {
  async avisarNuevoPedido(pedidoId, restauranteId) { console.log(`[aviso] nuevo pedido ${pedidoId} para ${restauranteId}`); },
  async avisarCancelacion(pedidoId, restauranteId) { console.log(`[aviso] pedido ${pedidoId} de ${restauranteId} cancelado`); },
};
