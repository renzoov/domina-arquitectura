import { z } from 'zod';

// #region peticion
/** La forma de lo que manda la app. Es de esta rebanada: si cambia, no cambia ninguna otra. */
export const cuerpoRealizar = z.object({
  restauranteId: z.uuid(),
  platos: z.array(z.object({ platoId: z.uuid(), cantidad: z.number().int().min(1).max(50) })).min(1),
  direccion: z.object({ latitud: z.number().min(-90).max(90), longitud: z.number().min(-180).max(180) }),
});

export const esquemaRealizar = cuerpoRealizar.extend({ clienteId: z.uuid() });   // más quién la hace
export interface RespuestaRealizar { pedidoId: string; envioCentavos: number; totalCentavos: number }
// #endregion peticion
