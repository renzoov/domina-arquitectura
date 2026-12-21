import { expect, it } from 'vitest';
import type { DetalleDePedido } from '@pedidos/nucleo';
import { presentarPedido } from './presentar-pedido';

const respuesta: DetalleDePedido = {
  id: 'p-1', estado: 'pendiente', restaurante: 'Pollería Don Lucho',
  lineas: [{ plato: 'Pollo a la brasa', cantidad: 2, subtotalCentavos: 1700 }], 
  subtotalCentavos: 1700, envioCentavos: 200, descuentoCentavos: 500, totalCentavos: 1400, sePuedeCancelar: true,
  llegada: { minimo: 30, maximo: 45 },
};

// #region prueba-presentador
it('muestra el mensaje de cocina y oculta cancelar', () => {
  const vista = presentarPedido({ ...respuesta, estado: 'en_cocina', sePuedeCancelar: false });
  expect(vista.mensaje).toBe('Tu pedido está en cocina');
  expect(vista.mostrarCancelar).toBe(false);
});
// #endregion prueba-presentador

it('da formato al total y a las líneas', () => {
  const vista = presentarPedido(respuesta);
  expect(vista.total).toBe('US$ 14.00');
  expect(vista.lineas).toEqual(['2 × Pollo a la brasa']);
});

it('muestra el envío y el cupón, y solo si hubo cupón', () => {
  expect(presentarPedido(respuesta).cargos).toEqual(['Envío: US$ 2.00', 'Cupón: −US$ 5.00']);
  expect(presentarPedido({ ...respuesta, envioCentavos: 0, descuentoCentavos: 0 }).cargos).toEqual(['Envío gratis']);
});

it('dice cuándo llega, si todavía hay algo que esperar', () => {
  expect(presentarPedido(respuesta).llegada).toBe('Llega en 30 a 45 min');
  expect(presentarPedido({ ...respuesta, llegada: null }).llegada).toBeNull();
});
