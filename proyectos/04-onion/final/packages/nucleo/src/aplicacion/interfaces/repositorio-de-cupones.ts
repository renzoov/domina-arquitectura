import type { Cupon } from '../../dominio/modelo/cupon';

// #region repositorio-de-cupones
export interface RepositorioDeCupones {
  buscar(codigo: string): Promise<Cupon | null>;
  usosDe(codigo: string, clienteId: string): Promise<number>;
  /** Si ese cliente ya lo usó, lanza CuponRechazado('ya_usado'): es la red de seguridad cuando dos pedidos llegan a la vez. */
  registrarUso(codigo: string, clienteId: string, pedidoId: string): Promise<void>;
}
// #endregion repositorio-de-cupones
