import { NoDisponible } from '@pedidos/plataforma/error-de-dominio';

// #region cobrador
/** Lo que Pedidos necesita de Pagos. No dice si es un módulo o un servicio: por eso se pudo cambiar uno por otro sin tocar Pedidos.
 *  Iniciar dos veces el cobro del mismo pedido es iniciarlo una. */
export interface Cobrador {
  cobrar(c: { pedidoId: string; montoCentavos: number }): Promise<{ pagoId: string }>;
}

/** Una función nunca «no contesta». Un servicio sí, y quien usa el puerto tiene que saberlo. */
export class PagosNoDisponible extends NoDisponible {
  readonly codigo = 'pagos_no_disponible';
  constructor() { super('No pudimos iniciar el pago. Tu pedido está guardado: inténtalo de nuevo en un momento'); }
}
// #endregion cobrador
