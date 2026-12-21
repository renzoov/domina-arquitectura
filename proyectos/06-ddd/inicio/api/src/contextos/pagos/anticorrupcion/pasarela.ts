import type { Dinero } from '@pedidos/compartido';
import { porEscribir } from '../../../compartido/dominio/por-escribir';
import type { Cobrador, ResultadoDeCobro } from '../cobrador';
import type { ClienteDeLaPasarela, PaymentIntent } from './proveedor';
/** Falta: del intento de pago de la pasarela a un ResultadoDeCobro. Un código que no conoces es «desconocido», no un error. */
export const aResultado = (_intento: PaymentIntent): ResultadoDeCobro => porEscribir('traducir la respuesta de la pasarela');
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
