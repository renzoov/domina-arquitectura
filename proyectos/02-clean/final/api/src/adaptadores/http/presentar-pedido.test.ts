import { expect, it } from 'vitest';
import type { RespuestaVerPedido } from '../../aplicacion/ver-pedido';
import { presentarPedido } from './presentar-pedido';

const respuesta: RespuestaVerPedido = {
  id: 'p-1', estado: 'pendiente', restaurante: 'Pollería Don Lucho',
  lineas: [{ plato: 'Pollo a la brasa', cantidad: 2, subtotalCentavos: 1700 }], totalCentavos: 1700, sePuedeCancelar: true,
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
