import type { Pedido } from '../../../aplicacion/dominio/pedido';
import type { Notificador } from '../../../aplicacion/puertos/salida/notificador';
import type { Registro } from '../../../compartido/registro';

// #region repartidor-de-avisos
/** Un Notificador hecho de otros: avisa por todos los canales, y uno que falla no detiene a los demás. */
export class RepartidorDeAvisos implements Notificador {
  constructor(private readonly canales: Notificador[], private readonly registro: Registro) {}
  avisarNuevoPedido(p: Pedido) { return this.repartir(p, (c) => c.avisarNuevoPedido(p)); }
  avisarCancelacion(p: Pedido) { return this.repartir(p, (c) => c.avisarCancelacion(p)); }

  private async repartir(p: Pedido, avisar: (canal: Notificador) => Promise<void>) {
    const resultados = await Promise.allSettled(this.canales.map(avisar));
    resultados.forEach((r, i) => {
      if (r.status === 'rejected') this.registro.error({ pedido: p.id, canal: this.canales[i]!.constructor.name, causa: r.reason });
    });
  }
}
// #endregion repartidor-de-avisos
