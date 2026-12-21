// #region contrato
// Lo que el borde usa
export { ArmarPedido } from './aplicacion/armar-pedido';
export { CancelarPedido } from './aplicacion/cancelar-pedido';
export { CotizarPedido } from './aplicacion/cotizar-pedido';
export { ListarPedidos } from './aplicacion/listar-pedidos';
export { RealizarPedido } from './aplicacion/realizar-pedido';
export { VerPedido } from './aplicacion/ver-pedido';
export { VerRestaurantes } from './aplicacion/ver-restaurantes';
export type { Cotizacion, DetalleDePedido, DetalleDeRestaurante, PeticionRealizar, RespuestaRealizar } from './aplicacion/tipos';
// Lo que el borde implementa
export type * from './aplicacion/interfaces';
// Errores que el borde traduce
export * from './dominio/errores';
// #endregion contrato
