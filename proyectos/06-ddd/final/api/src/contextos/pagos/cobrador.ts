import type { Dinero } from '@pedidos/compartido';

// #region cobrador
export type MotivoDePagoRechazado = 'fondos_insuficientes' | 'tarjeta_rechazada' | 'tarjeta_vencida' | 'desconocido';
export type ResultadoDeCobro = { ok: true; referencia: string; cobrado: Dinero } | { ok: false; motivo: MotivoDePagoRechazado };

/** Con las palabras de Pagos. Quién cobra de verdad, y cómo lo llama, se queda en `anticorrupcion/`. */
export interface Cobrador {
  cobrar(cobro: { pedidoId: string; monto: Dinero }): Promise<ResultadoDeCobro>;
  reembolsar(referencia: string, monto: Dinero): Promise<void>;
}
// #endregion cobrador
