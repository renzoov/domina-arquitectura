import type { EstadoDelPedido } from '../dominio/pedido';

// #region consulta-de-pedidos
/** Puerto de lectura para listar: no carga entidades, trae justo las columnas de la pantalla. */
export interface ConsultaDePedidos {
  resumenDelCliente(clienteId: string): Promise<ResumenDePedido[]>;
}
// #endregion consulta-de-pedidos

// #region listar-pedidos
export interface ResumenDePedido {
  id: string;
  restaurante: string;
  realizadoEn: Date;
  totalCentavos: number;
  estado: EstadoDelPedido;
}

export class ListarPedidos {
  constructor(private readonly consulta: ConsultaDePedidos) {}
  ejecutar({ clienteId }: { clienteId: string }) {
    return this.consulta.resumenDelCliente(clienteId);
  }
}
// #endregion listar-pedidos
