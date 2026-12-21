import type { PedidoId } from '../../../compartido/dominio/ids';
import type { Pedido } from './pedido';

// #region repositorio
/** Como una colección de pedidos. Uno por agregado: no hay repositorio de líneas. */
export interface RepositorioDePedidos {
  /** Lanza PedidoNoEncontrado. */
  obtener(id: PedidoId): Promise<Pedido>;
  /** Con sus líneas, su versión y sus eventos. Lanza ConflictoDeConcurrencia si alguien se adelantó. */
  guardar(pedido: Pedido): Promise<void>;
}
// #endregion repositorio
