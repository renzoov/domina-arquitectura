import { z } from 'zod';
import { evento } from './base';

export const PagoIniciadoV1 = evento('PagoIniciado');
export const PagoConfirmadoV1 = evento('PagoConfirmado').extend({ montoCentavos: z.number().int() });
export const PagoRechazadoV1 = evento('PagoRechazado').extend({ motivo: z.enum(['fondos_insuficientes', 'tarjeta_rechazada', 'tarjeta_vencida', 'desconocido']) });
