import type { PedidoId } from '../../../../compartido/dominio/ids';
import type { Pedido } from './pedido';

/** Lo que el cliente quiso hacer, una vez, aunque la petición llegue varias. */
export interface Intencion { clave: string; huella: string }

/** Como una colección de pedidos. Uno por agregado: no hay repositorio de líneas. */
export interface RepositorioDePedidos {
  /** Lanza PedidoNoEncontrado. */
  obtener(id: PedidoId): Promise<Pedido>;
  /** Con sus líneas, su versión y sus eventos. Lanza ConflictoDeConcurrencia si alguien se adelantó,
   *  e IntencionRepetida si ya había un pedido con esa clave. */
  guardar(pedido: Pedido, intencion?: Intencion): Promise<void>;
}
