import { z } from 'zod';

const publicado = <T extends string>(tipo: T) => z.object({ tipo: z.literal(tipo), version: z.literal(1), pedidoId: z.uuid(), ocurrioEn: z.iso.datetime() });
export const PagoConfirmadoV1 = publicado('PagoConfirmado').extend({ cobradoCentavos: z.number().int() });
export const PagoRechazadoV1 = publicado('PagoRechazado').extend({ motivo: z.string() });
