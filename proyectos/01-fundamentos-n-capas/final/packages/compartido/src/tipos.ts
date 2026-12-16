// #region tipos
export type EstadoDelPedido = 'pendiente' | 'en_cocina' | 'en_camino' | 'entregado' | 'cancelado';

export interface LineaDto {
  plato: string;
  precio: number;      // en centavos
  cantidad: number;
}

export interface PedidoDto {
  id: string;
  numero: string;      // corto, para mostrar: «A1B2C3»
  restauranteId: string;
  estado: EstadoDelPedido;
  total: number;       // en centavos
  lineas: LineaDto[];
  creadoEn: string;    // ISO 8601
}

export interface PlatoDto {
  id: string;
  nombre: string;
  precio: number;
}

export interface RestauranteDto {
  id: string;
  nombre: string;
  abre: number;        // minutos desde medianoche: 720 = 12:00
  cierra: number;
  minimoDeCompra: number;
  menu: PlatoDto[];
}

/** Lo que la app envía para hacer un pedido: qué platos y cuántos. El precio lo pone la API. */
export interface NuevoPedidoDto {
  restauranteId: string;
  platos: { platoId: string; cantidad: number }[];
}
// #endregion tipos
