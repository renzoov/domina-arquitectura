import { z } from 'zod';
import { evento, Punto } from './base';

export const ComandaCreadaV1 = evento('ComandaCreada').extend({ restauranteId: z.uuid() });
export const ComandaEmpezadaV1 = evento('ComandaEmpezada').extend({ restauranteId: z.uuid() });
/** Cocina no usa la dirección: la recibió en PedidoAceptado y la deja pasar para Reparto. */
export const ComandaListaV1 = evento('ComandaLista').extend({ restauranteId: z.uuid(), clienteId: z.uuid(), origen: Punto, destino: Punto.extend({ calle: z.string() }) });
