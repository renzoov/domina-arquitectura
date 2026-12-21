import { z } from 'zod';
import { evento, LineaV1, Punto } from './base';

// #region contratos-de-pedidos
export const PedidoRealizadoV1 = evento('PedidoRealizado').extend({ restauranteId: z.uuid(), totalCentavos: z.number().int(), lineas: z.array(LineaV1) });
export const PedidoAceptadoV1 = evento('PedidoAceptado').extend({
  restauranteId: z.uuid(),
  clienteId: z.uuid(),
  lineas: z.array(LineaV1),                                   // para Cocina
  origen: Punto,                                              // para Reparto: de dónde sale y a dónde va
  destino: Punto.extend({ calle: z.string() }),
});
export const PedidoRechazadoV1 = evento('PedidoRechazado').extend({ restauranteId: z.uuid(), clienteId: z.uuid(), motivo: z.string(), reembolsarCentavos: z.number().int() });
export const PedidoCanceladoV1 = evento('PedidoCancelado').extend({ restauranteId: z.uuid(), motivo: z.string(), reembolsarCentavos: z.number().int() });
/** El pago llegó cuando el pedido ya no seguía en pie. */
export const PagoTardioV1 = evento('PagoTardio').extend({ reembolsarCentavos: z.number().int() });
// #endregion contratos-de-pedidos
export type PedidoAceptadoV1 = z.infer<typeof PedidoAceptadoV1>;
export type PedidoRealizadoV1 = z.infer<typeof PedidoRealizadoV1>;
export type PedidoRechazadoV1 = z.infer<typeof PedidoRechazadoV1>;
export type PedidoCanceladoV1 = z.infer<typeof PedidoCanceladoV1>;
export type PagoTardioV1 = z.infer<typeof PagoTardioV1>;
