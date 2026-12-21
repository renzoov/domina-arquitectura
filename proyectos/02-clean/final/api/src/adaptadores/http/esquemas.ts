import { z } from 'zod';

// La forma de lo que llega por HTTP. Las reglas del negocio no van aquí: van en el dominio.
// #region esquemas
export const esquemaRealizarPedido = z.object({
  restauranteId: z.uuid(),
  platos: z.array(z.object({ platoId: z.uuid(), cantidad: z.number().int().min(1).max(50) })).min(1),
});

export const esquemaId = z.uuid();
// #endregion esquemas
