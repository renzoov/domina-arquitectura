// Así habla la pasarela: en inglés, con sus nombres y sus códigos. En un sistema real esto es su librería.
export interface PaymentIntent {
  id: string;
  status: 'succeeded' | 'requires_payment_method';
  amount_received: number;
  last_payment_error?: { decline_code: string };
}
export interface ClienteDeLaPasarela {
  createPaymentIntent(p: { amount: number; currency: 'usd'; metadata: Record<string, string>; idempotency_key: string }): Promise<PaymentIntent>;
  createRefund(p: { payment_intent: string; amount: number; idempotency_key: string }): Promise<void>;
}

/** Una pasarela de mentira, para desarrollar: rechaza lo que pase de US$ 200.00. */
export const pasarelaSimulada: ClienteDeLaPasarela = {
  async createPaymentIntent({ amount, idempotency_key }) {
    const id = `pi_${idempotency_key}`;
    return amount > 20_000
      ? { id, status: 'requires_payment_method', amount_received: 0, last_payment_error: { decline_code: 'insufficient_funds' } }
      : { id, status: 'succeeded', amount_received: amount };
  },
  async createRefund() {},
};
