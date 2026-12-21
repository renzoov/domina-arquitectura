import type { CotizacionDto, EstadoDelPedido } from '@pedidos/compartido';
import type { Carrito } from './modelo/carrito';

// #region api-de-pedidos
export interface EstadoParaMostrar {
  estado: EstadoDelPedido;
  sePuedeCancelar: boolean;
  restaurante: string;
  lineas: string[];         // ya con formato: «2 × Pizza margarita»
  total: string;
  cargos: string[];         // el envío y, si hubo, el cupón
  llegada: string | null;   // «Llega en 30 a 45 min», o null si ya no hay nada que esperar
}

export type Cotizacion = CotizacionDto;

export interface ApiDePedidos {
  /** El precio real, calculado por la API. Lanza CuponRechazado si el cupón no sirve. */
  cotizar(carrito: Carrito, cupon?: string): Promise<Cotizacion>;
  enviarPedido(carrito: Carrito, cupon?: string): Promise<{ pedidoId: string }>;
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
