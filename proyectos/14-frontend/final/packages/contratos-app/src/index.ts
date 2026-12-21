// Lo que el BFF le promete a la app. Un campo renombrado aquí no compila en ninguno de los dos.
// #region contratos
export interface PantallaMenu {
  id: string; nombre: string; minimoCentavos: number;
  platos: { id: string; nombre: string; categoria: string; precioCentavos: number; disponible: boolean }[];
}
export interface PantallaSeguimiento {
  id: string; restaurante: string; estado: EstadoPedido; lineas: string[]; totalTexto: string;
  /** null: no lo sabemos todavía. No es lo mismo que cero. */
  etaMin: number | null; repartidor: string | null;
  puedeCancelar: boolean;
}
// #endregion contratos
export type EstadoPedido = 'confirmado' | 'en_cocina' | 'listo' | 'en_camino' | 'entregado' | 'cancelado';
export interface RestauranteEnLista { id: string; nombre: string; minimoCentavos: number }
export interface Cupon { codigo: string; tipo: 'porcentaje' | 'fijo'; valor: number }
export interface PedidoNuevo { restauranteId: string; lineas: { platoId: string; cantidad: number }[]; cupon?: string; totalVistoCentavos: number }
