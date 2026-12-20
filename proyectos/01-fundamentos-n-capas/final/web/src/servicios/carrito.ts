import { calcularTotal, llegaAlMinimo, type PedidoDto, type PlatoDto, type RestauranteDto } from '@pedidos/compartido';
import { crearPedido } from '../api/pedidos';

// #region carrito
export interface LineaDelCarrito { platoId: string; plato: string; precio: number; cantidad: number }

export interface Carrito {
  restauranteId: string;
  minimoDeCompra: number;
  lineas: LineaDelCarrito[];
}

export function carritoVacio(r: Pick<RestauranteDto, 'id' | 'minimoDeCompra'>): Carrito {
  return { restauranteId: r.id, minimoDeCompra: r.minimoDeCompra, lineas: [] };
}

export function agregar(carrito: Carrito, plato: PlatoDto): Carrito {
  const yaEsta = carrito.lineas.some((l) => l.platoId === plato.id);
  const lineas = yaEsta
    ? carrito.lineas.map((l) => (l.platoId === plato.id ? { ...l, cantidad: l.cantidad + 1 } : l))
    : [...carrito.lineas, { platoId: plato.id, plato: plato.nombre, precio: plato.precio, cantidad: 1 }];
  return { ...carrito, lineas };
}

export function quitar(carrito: Carrito, platoId: string): Carrito {
  const lineas = carrito.lineas
    .map((l) => (l.platoId === platoId ? { ...l, cantidad: l.cantidad - 1 } : l))
    .filter((l) => l.cantidad > 0);
  return { ...carrito, lineas };
}

export const total = (carrito: Carrito) => calcularTotal(carrito.lineas);
export const falta = (carrito: Carrito) => Math.max(0, carrito.minimoDeCompra - total(carrito));
export const puedePedir = (carrito: Carrito) =>
  carrito.lineas.length > 0 && llegaAlMinimo(total(carrito), carrito.minimoDeCompra);

/** Envía qué platos y cuántos. El precio lo pone la API. */
export function hacerPedido(carrito: Carrito): Promise<PedidoDto> {
  return crearPedido({
    restauranteId: carrito.restauranteId,
    platos: carrito.lineas.map(({ platoId, cantidad }) => ({ platoId, cantidad })),
  });
}
// #endregion carrito
