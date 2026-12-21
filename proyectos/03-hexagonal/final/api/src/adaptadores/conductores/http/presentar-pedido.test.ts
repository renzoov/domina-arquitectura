import { expect, it } from 'vitest';
import type { DetalleDePedido } from '../../../aplicacion/puertos/entrada/consultar-pedidos';
import { presentarPedido } from './presentar-pedido';

const respuesta: DetalleDePedido = {
  id: 'p-1', estado: 'pendiente', restaurante: 'Pollería Don Lucho',
  lineas: [{ plato: 'Pollo a la brasa', cantidad: 2, subtotalCentavos: 1700 }], totalCentavos: 1700, sePuedeCancelar: true,
  llegada: { minimo: 30, maximo: 45, aproximada: true },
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
  expect(vista.total).toBe('US$ 17.00');
  expect(vista.lineas).toEqual(['2 × Pollo a la brasa']);
});

it('avisa cuando el tiempo es aproximado, y no lo muestra si ya no hay nada que esperar', () => {
  expect(presentarPedido(respuesta).llegada).toBe('Llega en 30 a 45 min (aproximado)');
  expect(presentarPedido({ ...respuesta, llegada: null }).llegada).toBeNull();
});
