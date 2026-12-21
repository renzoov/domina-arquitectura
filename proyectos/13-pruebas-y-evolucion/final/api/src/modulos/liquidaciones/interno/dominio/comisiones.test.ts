import { expect, it } from 'vitest';
import { liquidar, type Comision } from './comisiones';

const ventas = (n: number, totalCentavos = 1_999) => Array.from({ length: n }, (_, i) => ({ pedidoId: `p${i}`, totalCentavos }));
const escalonada: Comision = { tipo: 'escalonada', tramos: [{ desdePedidos: 0, porcentaje: 15 }, { desdePedidos: 3, porcentaje: 12 }] };

it('con la comisión escalonada, llegar al tramo baja la de todos los pedidos del mes', () => {
  expect(liquidar(ventas(2), escalonada).comisionCentavos).toBe(299 * 2);
  expect(liquidar(ventas(3), escalonada).comisionCentavos).toBe(239 * 3);
});
it('el orden en que se escribieron los tramos no importa', () => {
  expect(liquidar(ventas(3), { ...escalonada, tramos: escalonada.tramos.toReversed() })).toEqual(liquidar(ventas(3), escalonada));
});
it('una comisión fija nunca supera lo que costó el pedido', () => {
  expect(liquidar(ventas(1, 80), { tipo: 'fija', centavosPorPedido: 100 }).aPagarCentavos).toBe(0);
});
