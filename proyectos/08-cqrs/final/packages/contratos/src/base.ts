import { z } from 'zod';

/** Todo evento de integración dice qué es, qué versión es, de qué pedido habla y cuándo pasó. */
export const evento = <T extends string>(tipo: T) =>
  z.object({ tipo: z.literal(tipo), version: z.literal(1), pedidoId: z.uuid(), ocurrioEn: z.iso.datetime() });
export const Punto = z.object({ latitud: z.number(), longitud: z.number() });
export const LineaV1 = z.object({ platoId: z.uuid(), nombre: z.string(), cantidad: z.number().int() });
