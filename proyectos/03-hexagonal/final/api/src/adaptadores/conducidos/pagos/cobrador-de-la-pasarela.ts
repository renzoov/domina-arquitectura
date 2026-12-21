import type { Dinero } from '../../../aplicacion/dominio/dinero';
import { PasarelaNoDisponible, type MotivoDeRechazo } from '../../../aplicacion/dominio/errores';
import type { Cobrador, ResultadoDelCobro } from '../../../aplicacion/puertos/salida/cobrador';
import type { Registro } from '../../../compartido/registro';

interface RespuestaDeLaPasarela { id: string; status: string; decline_code?: string }

// #region traducir
const MOTIVOS: Record<string, MotivoDeRechazo> = {
  card_declined: 'rechazado',
  insufficient_funds: 'fondos_insuficientes',
};

function traducir(r: RespuestaDeLaPasarela, registro: Registro): ResultadoDelCobro {
  if (r.status === 'succeeded') return { aprobado: true, referencia: r.id };
  const motivo = MOTIVOS[r.decline_code ?? ''];
  if (!motivo) registro.error({ servicio: 'pagos', codigoDesconocido: r.decline_code });   // quizá merece su propio mensaje
  return { aprobado: false, motivo: motivo ?? 'rechazado' };
}
// #endregion traducir

// #region cobrador-de-la-pasarela
/** Habla con una pasarela por HTTP. Los nombres en inglés son los de ella, y no salen de este archivo. */
export class CobradorDeLaPasarela implements Cobrador {
  constructor(private readonly url: string, private readonly clave: string, private readonly registro: Registro, private readonly esperaMs = 5000) {}

  async cobrar(pedidoId: string, monto: Dinero): Promise<ResultadoDelCobro> {
    try {
      const r = await fetch(`${this.url}/charges`, {
        method: 'POST',
        headers: {
          authorization: `Bearer ${this.clave}`,
          'content-type': 'application/json',
          'idempotency-key': pedidoId,            // repetir la misma petición no cobra dos veces
        },
        body: JSON.stringify({ amount: monto.centavos, currency: 'usd', metadata: { order_id: pedidoId } }),
        signal: AbortSignal.timeout(this.esperaMs),
      });
      if (!r.ok && r.status !== 402) throw new Error(`La pasarela respondió ${r.status}`);   // 402: tarjeta rechazada
      return traducir(await r.json() as RespuestaDeLaPasarela, this.registro);
    } catch (causa) {
      this.registro.error({ servicio: 'pagos', pedidoId, causa });
      throw new PasarelaNoDisponible();           // no sabemos si se cobró: no es un rechazo
    }
  }
}
// #endregion cobrador-de-la-pasarela
