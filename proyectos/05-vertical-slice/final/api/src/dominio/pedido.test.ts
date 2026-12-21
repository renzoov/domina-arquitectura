import { describe, expect, it } from 'vitest';
import { CalculadoraDeEnvio } from './calculadora-de-envio';
import { Cupon } from './cupon';
import { Dinero } from './dinero';
import { NoLlegaAlMinimo, NoSePuedeCancelar, NoSePuedeModificar, PedidoConCupon, PlatoNoDisponible, RestauranteCerrado } from './errores';
import { Pedido, type DatosDelPedido } from './pedido';
import { Restaurante } from './restaurante';
import { Ubicacion } from './ubicacion';
import { ValidadorDeCupones } from './validador-de-cupones';

const restaurante = new Restaurante({
  id: 'r-1', nombre: 'La Esquina', abre: 12 * 60, cierra: 23 * 60, minimo: Dinero.centavos(2_000), tarifaPorKm: Dinero.centavos(150),
  ubicacion: Ubicacion.en(-12.11, -77.03), menu: [{ id: 'pizza', nombre: 'Pizza', precio: Dinero.centavos(1_200) }],
});
const nuevo = (cantidad = 2, minutosDelDia = 13 * 60) =>
  Pedido.nuevo({ id: 'p-1', restaurante, lineas: restaurante.lineas([{ platoId: 'pizza', cantidad }]), minutosDelDia });
const guardado = (cambios: Partial<DatosDelPedido> = {}) =>
  Pedido.desde({ id: 'p-1', estado: 'pendiente', subtotalCentavos: 2_400, envioCentavos: 200, descuentoCentavos: 0, ...cambios });

describe('Pedido', () => {
  it('no nace con el restaurante cerrado, bajo el mínimo o con un plato que no está en el menú', () => {
    expect(() => nuevo(2, 23 * 60)).toThrow(RestauranteCerrado);
    expect(() => nuevo(1)).toThrow(NoLlegaAlMinimo);
    expect(() => restaurante.lineas([{ platoId: 'otro', cantidad: 1 }])).toThrow(PlatoNoDisponible);
  });

  it('el total es subtotal + envío − descuento', () => {
    const p = nuevo();
    p.fijarEnvio(Dinero.centavos(200));
    p.aplicarDescuento(Dinero.centavos(500));
    expect(p.total.centavos).toBe(2_100);
  });

  // #region prueba-regla
  it.each(['en_cocina', 'en_camino', 'entregado', 'cancelado'] as const)('%s: ni se cancela ni acepta un cupón', (estado) => {
    expect(() => guardado({ estado }).cancelar()).toThrow(NoSePuedeCancelar);
    expect(() => guardado({ estado }).aplicarDescuento(Dinero.centavos(100))).toThrow(NoSePuedeModificar);
  });
  // #endregion prueba-regla

  it('acepta un solo cupón', () => {
    expect(() => guardado({ descuentoCentavos: 500 }).aplicarDescuento(Dinero.centavos(100))).toThrow(PedidoConCupon);
  });
});

it('el envío es gratis desde US$ 30.00 y cuesta al menos US$ 2.00', () => {
  const costo = (subtotal: number, km: number) => new CalculadoraDeEnvio().costo(Dinero.centavos(subtotal), restaurante, km).centavos;
  expect([costo(3_000, 4), costo(2_999, 4), costo(2_000, 0.5)]).toEqual([0, 600, 200]);
});

it.each([
  [1, 2_000, '2027-01-10', 'ya_usado'],
  [0, 999, '2027-01-10', 'no_llega_al_minimo'],
  [0, 2_000, '2027-02-01', 'vencido'],
])('un cupón con %i usos, subtotal %i y fecha %s no aplica: %s', (usos, subtotal, fecha, motivo) => {
  const cupon = Cupon.crear({ codigo: 'X', descuento: Dinero.centavos(500), minimo: Dinero.centavos(1_000), valeHasta: new Date('2027-02-01') });
  expect(new ValidadorDeCupones().validar(cupon, Dinero.centavos(subtotal), usos, new Date(fecha))).toEqual({ aplica: false, motivo });
});
