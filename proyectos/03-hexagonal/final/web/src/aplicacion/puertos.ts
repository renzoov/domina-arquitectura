import type { EstadoDelPedido } from '@pedidos/compartido';
import type { Carrito } from './carrito';

// #region api-de-pedidos
export interface EstadoParaMostrar {
  estado: EstadoDelPedido;
  sePuedeCancelar: boolean;
  restaurante: string;
  lineas: string[];         // ya con formato: «2 × Pizza margarita»
  total: string;
  llegada: string | null;   // «Llega en 30 a 45 min», o null si ya no hay nada que esperar
}

export interface ApiDePedidos {
  enviarPedido(carrito: Carrito): Promise<{ pedidoId: string }>;
  verEstado(pedidoId: string): Promise<EstadoParaMostrar>;
  cancelar(pedidoId: string): Promise<void>;
}
// #endregion api-de-pedidos

// #region almacen
export interface AlmacenDelCarrito {
  leer(): Carrito;
  guardar(carrito: Carrito): void;
}
// #endregion almacen
