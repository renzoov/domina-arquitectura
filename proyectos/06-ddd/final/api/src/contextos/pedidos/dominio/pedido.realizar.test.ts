import { Dinero } from '@pedidos/compartido';
import { describe, expect, it } from 'vitest';
import { RestauranteId } from '../../../compartido/dominio/ids';
import { CantidadInvalida, NoLlegaAlMinimo, PedidoSinLineas, PlatoDeOtroRestaurante, PlatoNoDisponible, RestauranteCerrado } from './errores';
import { Horario } from './horario';
import { Pedido } from './pedido';
import { ahora, paraRealizar, unPedido } from './pruebas/constructores';

// #region prueba-horario
describe('el horario del restaurante', () => {
  const lunes19a02 = Horario.de([{ dia: 1, abre: 19 * 60, cierra: 2 * 60 }]);

  it.each([
    ['lunes 18:59', 1, 18 * 60 + 59, false],
    ['lunes 19:00', 1, 19 * 60, true],
    ['martes 01:30', 2, 90, true],          // sigue el turno del lunes
    ['martes 02:00', 2, 120, false],
    ['lunes 01:30', 1, 90, false],          // el domingo no abrió
  ])('%s', (_cuando, dia, minutos, abierto) => {
    expect(lunes19a02.abiertoA({ dia, minutos })).toBe(abierto);
  });

  it('con dos turnos, cierra entre medio', () => {
    const almuerzoYCena = Horario.de([{ dia: 1, abre: 12 * 60, cierra: 15 * 60 }, { dia: 1, abre: 19 * 60, cierra: 23 * 60 }]);
    expect([13, 17, 20].map((h) => almuerzoYCena.abiertoA({ dia: 1, minutos: h * 60 }))).toEqual([true, false, true]);
  });
});
// #endregion prueba-horario

// #region prueba-realizar
describe('realizar un pedido', () => {
  it('fuera del horario del restaurante, no se realiza', () => {
    expect(() => Pedido.realizar(paraRealizar({ momento: { dia: 1, minutos: 23 * 60 } }))).toThrow(RestauranteCerrado);
  });
  it('por debajo del mínimo de compra, no se realiza', () => {
    expect(() => Pedido.realizar(paraRealizar({ cantidad: 1 }))).toThrow(NoLlegaAlMinimo);
  });
  it('con un plato de otro restaurante, no se realiza', () => {
    expect(() => Pedido.realizar(paraRealizar({ plato: { restauranteId: RestauranteId.nuevo() } }))).toThrow(PlatoDeOtroRestaurante);
  });
  it('con un plato agotado, no se realiza', () => {
    expect(() => Pedido.realizar(paraRealizar({ plato: { agotado: true } }))).toThrow(PlatoNoDisponible);
  });
  it('cobra el envío por distancia y registra que se realizó', () => {
    const p = Pedido.realizar(paraRealizar({ km: 3 }));
    expect(p.total).toEqual(Dinero.dolares(23.6));      // 20.00 + 3 km × 1.20
    expect(p.extraerEventos()).toEqual([{ tipo: 'PedidoRealizado', pedidoId: p.id, restauranteId: p.restauranteId, total: p.total, ocurrioEn: ahora }]);
  });
  it('desde US$ 30.00 el envío es gratis, y nunca cuesta menos de US$ 2.00', () => {
    expect(Pedido.realizar(paraRealizar({ cantidad: 3 })).envio).toEqual(Dinero.cero());
    expect(Pedido.realizar(paraRealizar({ km: 0.5 })).envio).toEqual(Dinero.dolares(2));
  });
});
// #endregion prueba-realizar

it('no existe un pedido sin líneas ni con 21 unidades de un plato', () => {
  expect(() => unPedido().conLineas().construir()).toThrow(PedidoSinLineas);
  expect(() => paraRealizar({ cantidad: 21 })).toThrow(CantidadInvalida);
});
