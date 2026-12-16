import { reloj } from '../compartido/reloj';
import * as pedidos from '../datos/pedidos.repositorio';
import * as restaurantes from '../datos/restaurantes.repositorio';
import {
  NoLlegaAlMinimo, NoSePuedeCancelar, PedidoNoEncontrado, PlatoNoDisponible, RestauranteCerrado, RestauranteNoEncontrado,
} from './errores';
import { calcularTotal, estaAbierto, llegaAlMinimo, puedeCancelarse } from './reglas';
import type { DatosPedido, Pedido } from './tipos';

// #region realizar-pedido
export async function realizarPedido(datos: DatosPedido): Promise<Pedido> {
  const restaurante = await restaurantes.buscarPorId(datos.restauranteId);
  if (!restaurante) throw new RestauranteNoEncontrado(datos.restauranteId);
  if (!estaAbierto(restaurante, reloj.ahora())) throw new RestauranteCerrado(restaurante.abre);

  const menu = await restaurantes.platosDe(restaurante.id);
  const lineas = datos.platos.map(({ platoId, cantidad }) => {
    const plato = menu.find((p) => p.id === platoId);
    if (!plato) throw new PlatoNoDisponible(platoId);
    return { plato: plato.nombre, precio: plato.precio, cantidad };   // el precio sale del menú, no de la petición
  });

  const total = calcularTotal(lineas);
  if (!llegaAlMinimo(total, restaurante.minimoDeCompra)) {
    throw new NoLlegaAlMinimo(restaurante.minimoDeCompra - total);
  }

  return pedidos.guardar({ clienteId: datos.clienteId, restauranteId: restaurante.id, lineas, total, estado: 'pendiente' });
}
// #endregion realizar-pedido

// #region cancelar-ver-listar
async function buscarDelCliente(id: string, clienteId: string): Promise<Pedido> {
  const pedido = await pedidos.buscarPorId(id);
  if (!pedido || pedido.clienteId !== clienteId) throw new PedidoNoEncontrado(id);  // ajeno = no existe
  return pedido;
}

export async function cancelarPedido(id: string, clienteId: string): Promise<Pedido> {
  const pedido = await buscarDelCliente(id, clienteId);
  if (!puedeCancelarse(pedido)) throw new NoSePuedeCancelar(pedido.estado);
  await pedidos.cambiarEstado(id, 'cancelado');
  return { ...pedido, estado: 'cancelado' };
}

export const verPedido = buscarDelCliente;

export function listarPedidos(clienteId: string): Promise<Pedido[]> {
  return pedidos.listarPorCliente(clienteId);
}
// #endregion cancelar-ver-listar
