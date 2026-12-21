import { z } from 'zod';

const de = <T extends string, D extends z.ZodRawShape>(tipo: T, datos: D) =>
  z.object({ tipo: z.literal(tipo), datos: z.object({ pagoId: z.uuid(), ...datos }), ocurrioEn: z.date() });
const centavos = z.number().int().positive();

// #region eventos
/** Los hechos que le pueden pasar a un pago. Los que ya están guardados no cambian nunca: si cambia la forma, sube la versión
 *  en `infraestructura/upcasters.ts`. El esquema los revisa antes de guardarlos, que es el último momento en que se puede. */
export const EventoDePago = z.discriminatedUnion('tipo', [
  de('PagoIniciado', { pedidoId: z.uuid(), montoCentavos: centavos, intento: z.number().int() }),
  de('PagoAutorizado', { referenciaPasarela: z.string() }),
  de('PagoRechazado', { motivo: z.enum(['fondos_insuficientes', 'tarjeta_rechazada', 'tarjeta_vencida', 'desconocido']) }),
  de('PagoCapturado', { montoCentavos: centavos, moneda: z.string(), comisionCentavos: z.number().int().nullable() }),
  de('ReembolsoSolicitado', { montoCentavos: centavos, motivo: z.string(), solicitadoPor: z.string() }),
  de('ReembolsoCompletado', { montoCentavos: centavos, referenciaPasarela: z.string() }),
  de('ReembolsoFallido', { montoCentavos: centavos, motivo: z.string() }),
]);
export type EventoDePago = z.infer<typeof EventoDePago>;
// #endregion eventos
export type MotivoDeRechazo = Extract<EventoDePago, { tipo: 'PagoRechazado' }>['datos']['motivo'];
