import { z } from 'zod';
import { evento } from './base';

export const PagoIniciadoV1 = evento('PagoIniciado');
export const PagoConfirmadoV1 = evento('PagoConfirmado').extend({ montoCentavos: z.number().int() });
/** `reembolsoId` identifica cada devolución: puede haber varias por pedido, y cada aviso puede llegar dos veces. */
export const ReembolsoHechoV1 = evento('ReembolsoHecho').extend({ reembolsoId: z.string(), montoCentavos: z.number().int() });
export const ReembolsoNoSePudoV1 = evento('ReembolsoNoSePudo').extend({ motivo: z.string() });
export const PagoRechazadoV1 = evento('PagoRechazado').extend({ motivo: z.enum(['fondos_insuficientes', 'tarjeta_rechazada', 'tarjeta_vencida', 'desconocido']) });
