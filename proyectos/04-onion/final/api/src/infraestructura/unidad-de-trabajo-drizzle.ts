import type { RepositorioDeCupones, RepositorioDePedidos, UnidadDeTrabajo } from '@pedidos/nucleo';
import type { BaseDeDatos } from './conexion';
import { RepositorioDeCuponesDrizzle } from './repositorio-de-cupones-drizzle';
import { RepositorioDePedidosDrizzle } from './repositorio-de-pedidos-drizzle';

// #region unidad-de-trabajo-drizzle
/** Una transacción: si algo lanza un error adentro, PostgreSQL deshace todo. */
export class UnidadDeTrabajoDrizzle implements UnidadDeTrabajo {
  constructor(private readonly db: BaseDeDatos) {}

  ejecutar<T>(trabajo: (r: { pedidos: RepositorioDePedidos; cupones: RepositorioDeCupones }) => Promise<T>): Promise<T> {
    return this.db.transaction((tx) => trabajo({
      pedidos: new RepositorioDePedidosDrizzle(tx),
      cupones: new RepositorioDeCuponesDrizzle(tx),
    }));
  }
}
// #endregion unidad-de-trabajo-drizzle
