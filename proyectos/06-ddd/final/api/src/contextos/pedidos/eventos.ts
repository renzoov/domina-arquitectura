import { z } from 'zod';

// #region lenguaje-publicado
// El lenguaje publicado de Pedidos: lo que cualquier otro contexto puede escuchar. Textos y números, sin clases del modelo.
const publicado = <T extends string>(tipo: T) => z.object({ tipo: z.literal(tipo), version: z.literal(1), pedidoId: z.uuid(), ocurrioEn: z.iso.datetime() });

export const PedidoRealizadoV1 = publicado('PedidoRealizado').extend({ restauranteId: z.uuid(), totalCentavos: z.number().int() });
export type PedidoRealizadoV1 = z.infer<typeof PedidoRealizadoV1>;

/** El restaurante aceptó: se puede cobrar y cocinar. */
export const PedidoAceptadoV1 = publicado('PedidoAceptado').extend({
  restauranteId: z.uuid(),
  clienteId: z.uuid(),
  totalCentavos: z.number().int(),
  platos: z.array(z.object({ platoId: z.uuid(), nombre: z.string(), cantidad: z.number().int() })),
});
export type PedidoAceptadoV1 = z.infer<typeof PedidoAceptadoV1>;

export const PedidoRechazadoV1 = publicado('PedidoRechazado').extend({ clienteId: z.uuid(), motivo: z.string() });
export type PedidoRechazadoV1 = z.infer<typeof PedidoRechazadoV1>;

export const PedidoCanceladoV1 = publicado('PedidoCancelado').extend({
  restauranteId: z.uuid(), motivo: z.string(), reembolsarCentavos: z.number().int(), avisarRestaurante: z.boolean(),
});
export type PedidoCanceladoV1 = z.infer<typeof PedidoCanceladoV1>;

/** El cobro llegó cuando el pedido ya estaba cancelado. */
export const PagoTardioV1 = publicado('PagoTardio').extend({ reembolsarCentavos: z.number().int() });
export type PagoTardioV1 = z.infer<typeof PagoTardioV1>;
// #endregion lenguaje-publicado
