import { and, eq, sql } from 'drizzle-orm';
import { z } from 'zod';
import { PedidoCambiado, PedidoNoEncontrado } from '../../../dominio/errores';
import type { EstadoDelPedido } from '../../../dominio/estado';
import { Pedido } from '../../../dominio/pedido';
import type { Db } from '../../../infraestructura/db';
import { pedidos } from '../../../infraestructura/esquema';
import { comando } from '../../../infraestructura/pipeline';

// #region handler
const esquema = z.object({ pedidoId: z.uuid(), clienteId: z.uuid() });

export const cancelarPedido = comando('cancelar-pedido', esquema, async ({ pedidoId, clienteId }, deps): Promise<void> => {
  const fila = await cargarFila(deps.db, pedidoId, clienteId);
  if (!fila) throw new PedidoNoEncontrado(pedidoId);
  if (fila.estado === 'cancelado') return;          // pulsó dos veces: ya tiene lo que quería

  const pedido = Pedido.desde(fila);                // fila → dominio, en la rebanada
  pedido.cancelar();                                // el dominio decide
  await guardarEstado(deps.db, pedido, fila.version);
  await deps.eventos.publicar({ tipo: 'PedidoCancelado', pedidoId, clienteId }, deps);   // que cada quien haga lo suyo
  deps.despues(() => deps.notificador.avisarCancelacion(pedidoId, fila.restauranteId));
});
// #endregion handler

// #region datos
const cargarFila = async (db: Db, pedidoId: string, clienteId: string) => {
  const [f] = await db.select().from(pedidos).where(and(eq(pedidos.id, pedidoId), eq(pedidos.clienteId, clienteId)));
  return f && { ...f, estado: f.estado as EstadoDelPedido };
};

/** Solo guarda si nadie lo cambió desde que lo leímos: la cocina pudo empezar en ese instante. */
async function guardarEstado(db: Db, pedido: Pedido, version: number) {
  const filas = await db.update(pedidos).set({ estado: pedido.estado, version: sql`${pedidos.version} + 1` })
    .where(and(eq(pedidos.id, pedido.id), eq(pedidos.version, version))).returning({ id: pedidos.id });
  if (filas.length === 0) throw new PedidoCambiado();
}
// #endregion datos
