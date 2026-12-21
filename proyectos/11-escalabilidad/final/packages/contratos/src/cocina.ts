import { z } from 'zod';
import { evento, LineaV1, Punto } from './base';

// #region contratos-de-cocina
/** Cocina trabaja con comandas; quien sigue un pedido, con pedidos. Por eso todos llevan los dos identificadores. */
const deCocina = <T extends string>(tipo: T) => evento(tipo).extend({ comandaId: z.uuid(), restauranteId: z.uuid() });

export const ComandaCreadaV1 = deCocina('ComandaCreada').extend({ codigo: z.string(), lineas: z.array(LineaV1), notas: z.string().nullable() });
export const ComandaAceptadaV1 = deCocina('ComandaAceptada');
export const PreparacionIniciadaV1 = deCocina('PreparacionIniciada');
/** Cocina no usa la dirección: la recibió en PedidoAceptado y la deja pasar para Reparto. */
export const ComandaListaV1 = deCocina('ComandaLista').extend({ clienteId: z.uuid(), origen: Punto, destino: Punto.extend({ calle: z.string() }) });
export const ComandaDescartadaV1 = deCocina('ComandaDescartada');
/** Las dos respuestas a AnularComanda. */
export const ComandaAnuladaV1 = evento('ComandaAnulada');
export const AnulacionRechazadaV1 = evento('AnulacionRechazada');
// #endregion contratos-de-cocina
