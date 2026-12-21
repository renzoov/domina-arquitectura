import { porEscribir } from '../../../aplicacion/dominio/por-escribir';
import type { Pedido } from '../../../aplicacion/dominio/pedido';
import type { Notificador } from '../../../aplicacion/puertos/salida/notificador';
import type { Registro } from '../../../compartido/registro';

/**
 * Lección «Notificaciones». Un Notificador hecho de otros: avisa por todos los canales.
 * Uno que falla no detiene a los demás, y queda anotado en el registro con el pedido y el canal.
 */
export class RepartidorDeAvisos implements Notificador {
  constructor(private readonly canales: Notificador[], private readonly registro: Registro) {}
  async avisarNuevoPedido(p: Pedido): Promise<void> { porEscribir('RepartidorDeAvisos.avisarNuevoPedido'); }
  async avisarCancelacion(p: Pedido): Promise<void> { porEscribir('RepartidorDeAvisos.avisarCancelacion'); }
}
