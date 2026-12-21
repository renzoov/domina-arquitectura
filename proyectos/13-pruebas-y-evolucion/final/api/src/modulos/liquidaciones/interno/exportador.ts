import { and, asc, eq } from 'drizzle-orm';
import type { BaseDeDatos } from '../../../compartido/infraestructura/db';
// De 2023: lee las tablas de Pedidos por la espalda. Nadie lo toca, así que se queda en la línea base (docs/deuda.md).
import { pedidos } from '../../pedidos/interno/infraestructura/esquema';

export async function exportarEntregados(db: BaseDeDatos, restauranteId: string): Promise<string> {
  const filas = await db.select({ id: pedidos.id, creadoEn: pedidos.creadoEn, total: pedidos.totalCentavos }).from(pedidos)
    .where(and(eq(pedidos.restauranteId, restauranteId), eq(pedidos.estado, 'entregado'))).orderBy(asc(pedidos.creadoEn));
  return ['pedido;fecha;total', ...filas.map((f) => `${f.id};${f.creadoEn.toISOString()};${(f.total / 100).toFixed(2)}`)].join('\n');
}
