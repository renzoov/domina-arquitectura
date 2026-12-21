import type { EstadoDelPedido } from '../../dominio/estado';
import type { ResumenDePedido } from '../salida/lectura-de-pedidos';

// #region consultar-pedidos
// Lo que la aplicación ofrece para mirar pedidos, sin cambiar nada.
export interface DetalleDePedido {
  id: string;
  estado: EstadoDelPedido;
  restaurante: string;
  lineas: { plato: string; cantidad: number; subtotalCentavos: number }[];
  totalCentavos: number;
  sePuedeCancelar: boolean;
  /** Minutos hasta que llega, contando la preparación. null si ya no va a llegar nada. */
  llegada: { minimo: number; maximo: number; aproximada: boolean } | null;
}

export interface ConsultarPedidos {
  ver(pedidoId: string, clienteId: string): Promise<DetalleDePedido>;
  listar(clienteId: string): Promise<ResumenDePedido[]>;
}
// #endregion consultar-pedidos
