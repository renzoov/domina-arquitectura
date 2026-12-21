import type { Pedido } from '../../dominio/pedido';

// #region repositorio-de-pedidos
// Lo que la aplicación necesita para guardar pedidos. Lo implementan los adaptadores.
export interface RepositorioDePedidos {
  buscarPorId(id: string): Promise<Pedido | null>;
  guardar(pedido: Pedido): Promise<void>;
}
// #endregion repositorio-de-pedidos
