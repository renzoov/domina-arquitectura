import { desc, eq } from 'drizzle-orm';
import type { LecturaDePedidos, ResumenDePedido } from '../../../aplicacion/puertos/salida/lectura-de-pedidos';
import type { EstadoDelPedido } from '../../../aplicacion/dominio/estado';
import type { Db } from './conexion';
import { pedidos, restaurantes } from './esquema';

// #region lectura-de-pedidos
export class LecturaDePedidosPostgres implements LecturaDePedidos {
  constructor(private readonly db: Db) {}
  async delCliente(clienteId: string, limite: number): Promise<ResumenDePedido[]> {
    const filas = await this.db
      .select({ id: pedidos.id, restaurante: restaurantes.nombre, realizadoEn: pedidos.creadoEn, totalCentavos: pedidos.totalCentavos, estado: pedidos.estado })
      .from(pedidos).innerJoin(restaurantes, eq(restaurantes.id, pedidos.restauranteId))
      .where(eq(pedidos.clienteId, clienteId)).orderBy(desc(pedidos.creadoEn)).limit(limite);
    return filas.map((f) => ({ ...f, estado: f.estado as EstadoDelPedido }));
  }
}
// #endregion lectura-de-pedidos
