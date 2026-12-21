import { z } from 'zod';
import { evento } from './base';

export const RepartidorAsignadoV1 = evento('RepartidorAsignado').extend({ restauranteId: z.uuid(), clienteId: z.uuid(), repartidor: z.string() });
export const EntregaCompletadaV1 = evento('EntregaCompletada').extend({ restauranteId: z.uuid(), clienteId: z.uuid() });
