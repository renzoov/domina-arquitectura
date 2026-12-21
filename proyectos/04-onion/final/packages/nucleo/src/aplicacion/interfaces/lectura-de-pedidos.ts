import type { EstadoDelPedido } from '../../dominio/modelo/estado';

// #region lectura-de-pedidos
export interface ResumenDePedido {
  id: string;
  restaurante: string;
  realizadoEn: Date;
  totalCentavos: number;
  estado: EstadoDelPedido;
}

/** Solo lectura, para mostrar: del más reciente al más antiguo. */
export interface LecturaDePedidos {
  delCliente(clienteId: string, limite: number): Promise<ResumenDePedido[]>;
}
// #endregion lectura-de-pedidos
