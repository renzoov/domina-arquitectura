import { z } from 'zod';

// La forma de lo que llega por HTTP. El sentido (si está abierto, si llega al mínimo) lo revisa el núcleo.
export const esquemaRealizarPedido = z.object({
  restauranteId: z.uuid(),
  platos: z.array(z.object({ platoId: z.uuid(), cantidad: z.number().int().min(1).max(50) })).min(1),
  destino: z.object({ latitud: z.number().min(-90).max(90), longitud: z.number().min(-180).max(180) }),
  cupon: z.string().trim().toUpperCase().min(1).max(20).optional(),   // «hola5» también vale
});

export const esquemaId = z.uuid();

/** La autenticación queda fuera de este tema: la app manda el identificador del cliente en una cabecera.
 *  En un sistema real saldría de una sesión verificada. Nunca del cuerpo de la petición. */
export const CABECERA_CLIENTE = 'x-cliente-id';
export const SIN_IDENTIFICAR = { error: 'sin_identificar', mensaje: 'Falta identificar al cliente' };
