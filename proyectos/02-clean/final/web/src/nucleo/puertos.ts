import type { EstadoDelPedido } from '@pedidos/compartido';
import type { Carrito } from './carrito';

// #region api-de-pedidos
export interface EstadoParaMostrar {
  estado: EstadoDelPedido;
  sePuedeCancelar: boolean;
  restaurante: string;
  lineas: string[];         // ya con formato: «2 × Pizza margarita»
  total: string;
}

export interface ApiDePedidos {
  enviarPedido(carrito: Carrito): Promise<{ pedidoId: string }>;
  verEstado(pedidoId: string): Promise<EstadoParaMostrar>;
  cancelar(pedidoId: string): Promise<void>;
}
// #endregion api-de-pedidos

export interface AlmacenDelCarrito {
  leer(): Carrito;
  guardar(carrito: Carrito): void;
}
