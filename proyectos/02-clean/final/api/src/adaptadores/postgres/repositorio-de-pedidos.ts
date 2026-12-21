import { eq } from 'drizzle-orm';
import type { RepositorioDePedidos } from '../../aplicacion/puertos';
import type { Pedido } from '../../dominio/pedido';
import type { Db } from './conexion';
import { lineas, pedidos } from './esquema';
import { aFila, aFilasDeLineas, aPedido } from './traducir-pedido';

// #region repositorio-de-pedidos
export class RepositorioDePedidosPostgres implements RepositorioDePedidos {
  constructor(private readonly db: Db) {}

  async buscarPorId(id: string): Promise<Pedido | null> {
    const fila = await this.db.query.pedidos.findFirst({
      where: eq(pedidos.id, id),
      with: { lineas: true },
    });
    return fila ? aPedido(fila) : null;
  }

  async delCliente(clienteId: string): Promise<Pedido[]> {
    const filas = await this.db.query.pedidos.findMany({ where: eq(pedidos.clienteId, clienteId), with: { lineas: true } });
    return filas.map(aPedido);
  }

  async guardar(pedido: Pedido): Promise<void> {
    await this.db.transaction(async (tx) => {
      await tx.insert(pedidos).values(aFila(pedido))
        .onConflictDoUpdate({ target: pedidos.id, set: { estado: pedido.estado } });
      const existentes = await tx.select({ id: lineas.id }).from(lineas).where(eq(lineas.pedidoId, pedido.id)).limit(1);
      if (existentes.length === 0) await tx.insert(lineas).values(aFilasDeLineas(pedido));
    });
  }
}
// #endregion repositorio-de-pedidos
