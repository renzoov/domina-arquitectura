import { formatearDolares } from '@pedidos/compartido';
import { createTransport, type Transporter } from 'nodemailer';
import type { Pedido } from '../../../aplicacion/dominio/pedido';
import type { Notificador } from '../../../aplicacion/puertos/salida/notificador';

/** El texto del correo es cosa del adaptador. Que haya que avisar, de la aplicación. */
export class NotificadorPorCorreo implements Notificador {
  private readonly smtp: Transporter;
  constructor(url: string, private readonly para: string) {
    this.smtp = createTransport(url, { from: 'Pedidos <pedidos@example.com>' });
  }

  async avisarNuevoPedido(p: Pedido) {
    const lineas = p.lineas.map((l) => `${l.cantidad.valor} × ${l.nombre}`).join('\n');
    await this.enviar(`Nuevo pedido ${p.id}`, `${lineas}\n\nTotal: ${formatearDolares(p.total.centavos)}`);
  }
  async avisarCancelacion(p: Pedido) { await this.enviar(`Pedido ${p.id} cancelado`, 'El cliente canceló. No lo prepares.'); }

  private enviar(subject: string, text: string) { return this.smtp.sendMail({ to: this.para, subject, text }); }
}
