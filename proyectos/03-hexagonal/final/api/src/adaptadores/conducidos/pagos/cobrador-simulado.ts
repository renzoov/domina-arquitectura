import type { Dinero } from '../../../aplicacion/dominio/dinero';
import { PasarelaNoDisponible } from '../../../aplicacion/dominio/errores';
import type { Cobrador, ResultadoDelCobro } from '../../../aplicacion/puertos/salida/cobrador';

// #region cobrador-simulado
export class CobradorSimulado implements Cobrador {
  readonly cobros: { pedidoId: string; monto: Dinero }[] = [];
  private caido = false;
  constructor(private respuesta: ResultadoDelCobro = { aprobado: true, referencia: 'sim-1' }, private readonly demoraMs = 0) {}

  responder(r: ResultadoDelCobro) { this.respuesta = r; }
  /** A partir de ahora no contesta: el caso casi imposible de provocar con la pasarela real. */
  caer() { this.caido = true; }

  async cobrar(pedidoId: string, monto: Dinero) {
    if (this.demoraMs) await new Promise((r) => setTimeout(r, this.demoraMs));
    if (this.caido) throw new PasarelaNoDisponible();
    this.cobros.push({ pedidoId, monto });
    return this.respuesta;
  }
}
// #endregion cobrador-simulado
