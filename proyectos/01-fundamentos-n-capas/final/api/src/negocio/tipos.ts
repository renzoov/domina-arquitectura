import type { EstadoDelPedido } from '@pedidos/compartido';

// #region tipos-del-negocio
export interface Restaurante {
  id: string;
  nombre: string;
  abre: number;
  cierra: number;
  minimoDeCompra: number;
}

export interface Plato {
  id: string;
  restauranteId: string;
  nombre: string;
  precio: number;
}

export interface LineaDePedido {
  plato: string;
  precio: number;
  cantidad: number;
}

export interface Pedido {
  id: string;
  clienteId: string;
  restauranteId: string;
  estado: EstadoDelPedido;
  total: number;
  lineas: LineaDePedido[];
  creadoEn: Date;
}

export type NuevoPedido = Omit<Pedido, 'id' | 'creadoEn'>;

/** Lo que llega para hacer un pedido: quién, dónde, qué platos y cuántos. */
export interface DatosPedido {
  clienteId: string;
  restauranteId: string;
  platos: { platoId: string; cantidad: number }[];
}
// #endregion tipos-del-negocio
