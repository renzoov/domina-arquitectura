import { Dinero } from '@pedidos/compartido';
import { describe, expect, it } from 'vitest';
import { RestauranteId } from '../../../compartido/dominio/ids';
import { Cupon } from './cupon';
import { DescuentoInvalido, NoSePuedeModificar, PedidoConCupon } from './errores';
import { ahora, unPedido } from './pruebas/constructores';
import { ValidadorDeCupones } from './validador-de-cupones';

const aqui = RestauranteId.nuevo();
const VENCE = new Date('2027-02-01T05:00Z');      // las 00:00 del 1 de febrero en Lima
const cupon = new Cupon('ENERO', { porcentaje: 10 }, Dinero.dolares(15), VENCE, [aqui]);
const contexto = { subtotal: Dinero.dolares(20), restauranteId: aqui, usosDelCliente: 0, ahora };

// #region prueba-validador
describe('¿este cupón sirve aquí?', () => {
  it('10 % de US$ 20.00 son US$ 2.00', () => {
    expect(new ValidadorDeCupones().validar(cupon, contexto)).toEqual({ aplica: true, descuento: Dinero.dolares(2) });
  });

  it.each([
    ['ya_usado', { usosDelCliente: 1 }],
    ['vencido', { ahora: VENCE }],
    ['no_llega_al_minimo', { subtotal: Dinero.dolares(14.99) }],
    ['restaurante_no_incluido', { restauranteId: RestauranteId.nuevo() }],
  ])('no: %s', (motivo, cambio) => {
    expect(new ValidadorDeCupones().validar(cupon, { ...contexto, ...cambio })).toEqual({ aplica: false, motivo });
  });

  it('vale todo el último día, hasta el último minuto', () => {
    expect(new ValidadorDeCupones().validar(cupon, { ...contexto, ahora: new Date(VENCE.getTime() - 1) }).aplica).toBe(true);
  });
});
// #endregion prueba-validador

describe('¿este descuento cabe en el pedido?', () => {
  it('baja el total y registra que se aplicó', () => {
    const p = unPedido().construir();
    p.aplicarCupon('ENERO', Dinero.dolares(5), ahora);
    expect(p.total).toEqual(Dinero.dolares(17));       // 20.00 + 2.00 − 5.00
    expect(p.extraerEventos()).toEqual([{ tipo: 'CuponAplicado', pedidoId: p.id, codigo: 'ENERO', clienteId: p.clienteId, ocurrioEn: ahora }]);
  });
  it('no más que el subtotal, no dos veces y no después de aceptado', () => {
    expect(() => unPedido().construir().aplicarCupon('X', Dinero.dolares(21), ahora)).toThrow(DescuentoInvalido);
    expect(() => unPedido().enEstado('aceptado').construir().aplicarCupon('X', Dinero.dolares(1), ahora)).toThrow(NoSePuedeModificar);
    const p = unPedido().construir();
    p.aplicarCupon('X', Dinero.dolares(1), ahora);
    expect(() => p.aplicarCupon('Y', Dinero.dolares(1), ahora)).toThrow(PedidoConCupon);
  });
});
