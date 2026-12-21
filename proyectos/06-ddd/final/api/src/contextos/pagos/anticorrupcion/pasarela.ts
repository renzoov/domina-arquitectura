import { Dinero } from '@pedidos/compartido';
import type { Cobrador, MotivoDePagoRechazado, ResultadoDeCobro } from '../cobrador';
import type { ClienteDeLaPasarela, PaymentIntent } from './proveedor';

// #region traductor
const MOTIVOS: Record<string, MotivoDePagoRechazado> = {
  insufficient_funds: 'fondos_insuficientes',
  generic_decline: 'tarjeta_rechazada',
  expired_card: 'tarjeta_vencida',
};

export const aResultado = (intento: PaymentIntent): ResultadoDeCobro =>
  intento.status === 'succeeded'
    ? { ok: true, referencia: intento.id, cobrado: Dinero.centavos(intento.amount_received) }
    : { ok: false, motivo: MOTIVOS[intento.last_payment_error?.decline_code ?? ''] ?? 'desconocido' };
// #endregion traductor

// #region pasarela
export class CobradorPorPasarela implements Cobrador {
  constructor(private readonly api: ClienteDeLaPasarela) {}

  async cobrar(c: { pedidoId: string; monto: Dinero }) {
    const intento = await this.api.createPaymentIntent({
      amount: c.monto.centavos, currency: 'usd', metadata: { pedidoId: c.pedidoId },
      idempotency_key: c.pedidoId,      // si lo pedimos dos veces, la pasarela cobra una
    });
    return aResultado(intento);
  }

  async reembolsar(referencia: string, monto: Dinero) {
    await this.api.createRefund({ payment_intent: referencia, amount: monto.centavos, idempotency_key: `reembolso-${referencia}` });
  }
}
// #endregion pasarela
