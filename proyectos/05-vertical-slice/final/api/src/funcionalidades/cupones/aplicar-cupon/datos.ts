import { and, count, eq, sql } from 'drizzle-orm';
import { Cupon } from '../../../dominio/cupon';
import { Dinero } from '../../../dominio/dinero';
import { CuponRechazado, PedidoCambiado } from '../../../dominio/errores';
import type { EstadoDelPedido } from '../../../dominio/estado';
import type { Pedido } from '../../../dominio/pedido';
import type { Db } from '../../../infraestructura/db';
import { cupones, pedidos, usosDeCupon } from '../../../infraestructura/esquema';

// #region datos
/** Se parece a la de cancelar-pedido, y está bien: cada rebanada tiene la suya y la cambia sin preguntar. */
export async function cargarFila(db: Db, pedidoId: string, clienteId: string) {
  const [f] = await db.select().from(pedidos).where(and(eq(pedidos.id, pedidoId), eq(pedidos.clienteId, clienteId)));
  return f && { ...f, estado: f.estado as EstadoDelPedido };
}

export async function cargarCupon(db: Db, codigo: string) {
  const [f] = await db.select().from(cupones).where(eq(cupones.codigo, codigo));
  return f && Cupon.crear({ codigo, descuento: Dinero.centavos(f.descuentoCentavos), minimo: Dinero.centavos(f.minimoCentavos), valeHasta: f.valeHasta });
}

export async function usosDe(db: Db, codigo: string, clienteId: string) {
  const [f] = await db.select({ n: count() }).from(usosDeCupon).where(and(eq(usosDeCupon.codigo, codigo), eq(usosDeCupon.clienteId, clienteId)));
  return f?.n ?? 0;
}

export async function guardarTotales(db: Db, pedido: Pedido, version: number) {
  const filas = await db.update(pedidos)
    .set({ descuentoCentavos: pedido.descuento.centavos, totalCentavos: pedido.total.centavos, version: sql`${pedidos.version} + 1` })
    .where(and(eq(pedidos.id, pedido.id), eq(pedidos.version, version))).returning({ id: pedidos.id });
  if (filas.length === 0) throw new PedidoCambiado();
}

export async function registrarUso(db: Db, codigo: string, clienteId: string, pedidoId: string) {
  const filas = await db.insert(usosDeCupon).values({ codigo, clienteId, pedidoId }).onConflictDoNothing().returning({ codigo: usosDeCupon.codigo });
  if (filas.length === 0) throw new CuponRechazado('ya_usado');   // otro pedido del mismo cliente llegó antes
}
// #endregion datos
