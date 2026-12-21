import { and, asc, eq, gte, lt } from 'drizzle-orm';
import type { BaseDeDatos } from '../../../compartido/infraestructura/db';
import { acuerdos, ventas } from './esquema';
import type { Libro } from './libro';

export const libroEnLaBase = (db: BaseDeDatos): Libro => ({
  ventas: async (restauranteId, desde, hasta) => (await db.select({ pedidoId: ventas.pedidoId, totalCentavos: ventas.totalCentavos }).from(ventas)
    .where(and(eq(ventas.restauranteId, restauranteId), eq(ventas.pagada, true), gte(ventas.entregadaEn, desde), lt(ventas.entregadaEn, hasta))).orderBy(asc(ventas.entregadaEn)))
    .map((v) => ({ ...v, totalCentavos: v.totalCentavos ?? 0 })),
  comision: async (restauranteId) => (await db.select().from(acuerdos).where(eq(acuerdos.restauranteId, restauranteId)))[0]?.comision ?? null,
});
