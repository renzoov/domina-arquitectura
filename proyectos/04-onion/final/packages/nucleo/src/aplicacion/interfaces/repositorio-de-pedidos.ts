import type { Pedido } from '../../dominio/modelo/pedido';

// #region repositorio-de-pedidos
// Lo que el núcleo necesita para guardar pedidos. Lo implementa la infraestructura.
export interface RepositorioDePedidos {
  buscarPorId(id: string): Promise<Pedido | null>;
  guardar(pedido: Pedido): Promise<void>;
}
// #endregion repositorio-de-pedidos
