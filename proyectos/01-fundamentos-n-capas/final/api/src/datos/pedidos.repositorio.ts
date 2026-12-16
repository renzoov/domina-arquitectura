import { desc, eq } from 'drizzle-orm';
import type { Pedido, NuevoPedido } from '../negocio/tipos';
import { db } from './conexion';
import { lineasDePedido, pedidos } from './esquema';

type FilaConLineas = typeof pedidos.$inferSelect & { lineas: (typeof lineasDePedido.$inferSelect)[] };

// #region traducir-fila
function aPedido(fila: FilaConLineas): Pedido {
  return {
    id: fila.id,
    clienteId: fila.clienteId,
    restauranteId: fila.restauranteId,
    estado: fila.estado as Pedido['estado'],
    total: fila.total,
    creadoEn: fila.creadoEn,
    lineas: fila.lineas.map((l) => ({ plato: l.plato, precio: l.precio, cantidad: l.cantidad })),
  };
}
// #endregion traducir-fila

// #region repositorio-de-pedidos
export async function guardar(nuevo: NuevoPedido): Promise<Pedido> {
  return db.transaction(async (tx) => {
    const [fila] = await tx.insert(pedidos).values({
      clienteId: nuevo.clienteId, restauranteId: nuevo.restauranteId, estado: nuevo.estado, total: nuevo.total,
    }).returning();
    if (!fila) throw new Error('PostgreSQL no devolvió el pedido guardado');
    const lineas = await tx.insert(lineasDePedido)
      .values(nuevo.lineas.map((l) => ({ ...l, pedidoId: fila.id })))
      .returning();
    return aPedido({ ...fila, lineas });
  });
}

export async function buscarPorId(id: string): Promise<Pedido | null> {
  const fila = await db.query.pedidos.findFirst({ where: eq(pedidos.id, id), with: { lineas: true } });
  return fila ? aPedido(fila) : null;
}

export async function cambiarEstado(id: string, estado: Pedido['estado']): Promise<void> {
  await db.update(pedidos).set({ estado }).where(eq(pedidos.id, id));
}

export async function listarPorCliente(clienteId: string): Promise<Pedido[]> {
  const filas = await db.query.pedidos.findMany({
    where: eq(pedidos.clienteId, clienteId), with: { lineas: true }, orderBy: desc(pedidos.creadoEn), limit: 50,
  });
  return filas.map(aPedido);
}
// #endregion repositorio-de-pedidos
