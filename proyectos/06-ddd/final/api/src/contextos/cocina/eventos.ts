import { z } from 'zod';

const publicado = <T extends string>(tipo: T) => z.object({ tipo: z.literal(tipo), version: z.literal(1), comandaId: z.uuid(), pedidoId: z.uuid(), ocurrioEn: z.iso.datetime() });
export const ComandaEmpezadaV1 = publicado('ComandaEmpezada');
export const ComandaListaV1 = publicado('ComandaLista');
