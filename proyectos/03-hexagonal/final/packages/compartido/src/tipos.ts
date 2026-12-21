// Lo que viaja por HTTP entre la API y la app. Cada lado tiene su propia aplicación; esto es solo el contrato.
// #region tipos
export type EstadoDelPedido = 'pendiente' | 'en_cocina' | 'en_camino' | 'entregado' | 'cancelado';

export interface RestauranteDto {
  id: string;
  nombre: string;
  abre: number;            // minutos desde medianoche: 720 = 12:00
  cierra: number;
  minimoCentavos: number;
  menu: { id: string; nombre: string; precioCentavos: number }[];
}

/** POST /api/pedidos: qué platos y cuántos. El precio lo pone la API. */
export interface NuevoPedidoDto {
  restauranteId: string;
  platos: { platoId: string; cantidad: number }[];
  destino: { latitud: number; longitud: number };
}
export interface PedidoCreadoDto { pedidoId: string; totalCentavos: number }

/** GET /api/pedidos/:id, ya presentado por la API. */
export interface VistaDelPedidoDto {
  id: string;
  estado: EstadoDelPedido;
  restaurante: string;
  mensaje: string;
  total: string;
  lineas: string[];
  mostrarCancelar: boolean;
  llegada: string | null;
}

/** GET /api/pedidos */
export interface ResumenDePedidoDto {
  id: string;
  restaurante: string;
  realizadoEn: string;     // ISO 8601
  totalCentavos: number;
  estado: EstadoDelPedido;
}

/** Cuerpo de cualquier error: un código estable para el programa y un mensaje para la persona. */
export interface ErrorDto { error: string; mensaje?: string }
// #endregion tipos
