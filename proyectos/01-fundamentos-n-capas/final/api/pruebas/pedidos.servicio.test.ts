import { beforeEach, describe, expect, it, vi } from 'vitest';
import * as pedidos from '../src/datos/pedidos.repositorio';
import * as restaurantes from '../src/datos/restaurantes.repositorio';
import { reloj } from '../src/compartido/reloj';
import { NoLlegaAlMinimo, NoSePuedeCancelar, PedidoNoEncontrado, PlatoNoDisponible, RestauranteCerrado, RestauranteNoEncontrado } from '../src/negocio/errores';
import { cancelarPedido, realizarPedido, verPedido } from '../src/negocio/pedidos.servicio';
import type { Pedido } from '../src/negocio/tipos';
import { hora, laEsquina } from './ayudas';

// #region simular-modulos
vi.mock('../src/datos/restaurantes.repositorio');   // atada a la ruta del archivo
vi.mock('../src/datos/pedidos.repositorio');
vi.mock('../src/compartido/reloj', () => ({ reloj: { ahora: vi.fn() } }));
// #endregion simular-modulos

const pizza = { id: 'pizza', restauranteId: laEsquina.id, nombre: 'Pizza margarita', precio: 1200 };
const peticion = (cantidad: number) => ({ clienteId: 'ana', restauranteId: laEsquina.id, platos: [{ platoId: 'pizza', cantidad }] });
const pedidoDeAna: Pedido = {
  id: 'p1', clienteId: 'ana', restauranteId: laEsquina.id, estado: 'pendiente', total: 2400,
  lineas: [{ plato: 'Pizza margarita', precio: 1200, cantidad: 2 }], creadoEn: new Date(),
};

beforeEach(() => {
  vi.resetAllMocks();
  vi.mocked(reloj.ahora).mockReturnValue(hora('13:00'));
  vi.mocked(restaurantes.buscarPorId).mockResolvedValue(laEsquina);
  vi.mocked(restaurantes.platosDe).mockResolvedValue([pizza]);
  vi.mocked(pedidos.guardar).mockImplementation(async (n) => ({ ...n, id: 'nuevo', creadoEn: new Date() }));
});

describe('realizarPedido', () => {
  it('calcula el total con los precios del menú y lo guarda pendiente', async () => {
    const pedido = await realizarPedido(peticion(2));
    expect(pedido).toMatchObject({ total: 2400, estado: 'pendiente', lineas: [{ plato: 'Pizza margarita', precio: 1200, cantidad: 2 }] });
  });

  // #region prueba-servicio
  it('rechaza un pedido si el restaurante está cerrado', async () => {
    vi.mocked(reloj.ahora).mockReturnValue(hora('03:00'));
    await expect(realizarPedido(peticion(2))).rejects.toBeInstanceOf(RestauranteCerrado);
    expect(pedidos.guardar).not.toHaveBeenCalled();
  });
  // #endregion prueba-servicio

  it('dice cuánto falta si no llega al mínimo', async () => {
    const error = await realizarPedido(peticion(1)).catch((e: unknown) => e);
    expect(error).toBeInstanceOf(NoLlegaAlMinimo);
    expect((error as Error).message).toBe('Faltan US$ 8.00 para llegar al mínimo de compra.');
  });

  it('rechaza un plato que no está en el menú', async () => {
    vi.mocked(restaurantes.platosDe).mockResolvedValue([]);
    await expect(realizarPedido(peticion(2))).rejects.toBeInstanceOf(PlatoNoDisponible);
  });

  it('rechaza un restaurante que no existe', async () => {
    vi.mocked(restaurantes.buscarPorId).mockResolvedValue(null);
    await expect(realizarPedido(peticion(2))).rejects.toBeInstanceOf(RestauranteNoEncontrado);
  });
});

describe('cancelarPedido y verPedido', () => {
  it('cancela un pedido pendiente', async () => {
    vi.mocked(pedidos.buscarPorId).mockResolvedValue(pedidoDeAna);
    expect((await cancelarPedido('p1', 'ana')).estado).toBe('cancelado');
    expect(pedidos.cambiarEstado).toHaveBeenCalledWith('p1', 'cancelado');
  });

  it('no cancela lo que ya está en cocina', async () => {
    vi.mocked(pedidos.buscarPorId).mockResolvedValue({ ...pedidoDeAna, estado: 'en_cocina' });
    await expect(cancelarPedido('p1', 'ana')).rejects.toBeInstanceOf(NoSePuedeCancelar);
    expect(pedidos.cambiarEstado).not.toHaveBeenCalled();
  });

  it('un pedido ajeno se trata como si no existiera', async () => {
    vi.mocked(pedidos.buscarPorId).mockResolvedValue(pedidoDeAna);
    await expect(verPedido('p1', 'luis')).rejects.toBeInstanceOf(PedidoNoEncontrado);
    await expect(cancelarPedido('p1', 'luis')).rejects.toBeInstanceOf(PedidoNoEncontrado);
  });
});
