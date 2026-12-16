import type { PedidoDto, RestauranteDto } from '@pedidos/compartido';
import type { Pedido, Plato, Restaurante } from '../negocio/tipos';

// #region a-pedido-dto
export function aPedidoDto(p: Pedido): PedidoDto {
  return {
    id: p.id,
    numero: p.id.slice(0, 6).toUpperCase(),
    restauranteId: p.restauranteId,
    estado: p.estado,
    total: p.total,
    lineas: p.lineas,
    creadoEn: p.creadoEn.toISOString(),
  };
}
// #endregion a-pedido-dto

export function aRestauranteDto(r: Restaurante, menu: Plato[] = []): RestauranteDto {
  return {
    id: r.id, nombre: r.nombre, abre: r.abre, cierra: r.cierra, minimoDeCompra: r.minimoDeCompra,
    menu: menu.map((p) => ({ id: p.id, nombre: p.nombre, precio: p.precio })),
  };
}
