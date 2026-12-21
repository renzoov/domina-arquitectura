import { expect, it } from 'vitest';
import { presentar, type DatosDelPedido } from './presentar';

const pedido: DatosDelPedido = {
  estado: 'en_cocina', restaurante: 'La Esquina', lineas: [{ nombre: 'Pizza', cantidad: 2 }], envioCentavos: 200, descuentoCentavos: 500, totalCentavos: 2_100, estimadoMin: 30,
};

it('en cocina va por la mitad, con el envío y el cupón a la vista', () => {
  expect(presentar(pedido)).toEqual({
    titulo: 'Tu pedido está en cocina', progreso: 50, detalle: 'La Esquina · US$ 21.00 · llega en unos 30 min',
    lineas: ['2 × Pizza', 'Envío: US$ 2.00', 'Cupón: −US$ 5.00'],
  });
});

it('un pedido cancelado no avanza ni tiene hora', () => {
  expect(presentar({ ...pedido, estado: 'cancelado', estimadoMin: null })).toMatchObject({ progreso: 0, detalle: 'La Esquina · US$ 21.00' });
});
