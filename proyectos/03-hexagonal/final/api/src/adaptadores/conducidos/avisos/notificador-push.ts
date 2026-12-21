import type { Pedido } from '../../../aplicacion/dominio/pedido';
import type { Notificador } from '../../../aplicacion/puertos/salida/notificador';

/** Notificaciones en la app del restaurante, a través de un servicio de push por HTTP. */
export class NotificadorPush implements Notificador {
  constructor(private readonly url: string, private readonly clave: string) {}
  avisarNuevoPedido(p: Pedido) { return this.enviar(p, 'Nuevo pedido'); }
  avisarCancelacion(p: Pedido) { return this.enviar(p, 'Pedido cancelado'); }

  private async enviar(p: Pedido, titulo: string) {
    const r = await fetch(this.url, {
      method: 'POST',
      headers: { authorization: `Bearer ${this.clave}`, 'content-type': 'application/json' },
      body: JSON.stringify({ topic: `restaurante-${p.restauranteId}`, title: titulo, data: { pedidoId: p.id } }),
      signal: AbortSignal.timeout(3000),
    });
    if (!r.ok) throw new Error(`El servicio de push respondió ${r.status}`);
  }
}
