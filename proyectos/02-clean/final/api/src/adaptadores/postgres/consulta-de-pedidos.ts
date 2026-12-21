import { desc, eq } from 'drizzle-orm';
import type { ConsultaDePedidos, ResumenDePedido } from '../../aplicacion/listar-pedidos';
import type { EstadoDelPedido } from '../../dominio/pedido';
import type { Db } from './conexion';
import { pedidos, restaurantes } from './esquema';

// #region consulta-de-pedidos
export class ConsultaDePedidosPostgres implements ConsultaDePedidos {
  constructor(private readonly db: Db) {}
  async resumenDelCliente(clienteId: string): Promise<ResumenDePedido[]> {
    const filas = await this.db
      .select({ id: pedidos.id, restaurante: restaurantes.nombre, realizadoEn: pedidos.creadoEn, totalCentavos: pedidos.totalCentavos, estado: pedidos.estado })
      .from(pedidos).innerJoin(restaurantes, eq(restaurantes.id, pedidos.restauranteId))
      .where(eq(pedidos.clienteId, clienteId)).orderBy(desc(pedidos.creadoEn)).limit(50);
    return filas.map((f) => ({ ...f, estado: f.estado as EstadoDelPedido }));
  }
}
// #endregion consulta-de-pedidos
