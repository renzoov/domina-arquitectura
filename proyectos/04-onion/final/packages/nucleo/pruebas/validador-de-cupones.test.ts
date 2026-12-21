import { expect, it } from 'vitest';
import { Dinero } from '../src/dominio/modelo';
import { ValidadorDeCupones } from '../src/dominio/servicios/validador-de-cupones';
import { hola5 } from './constructores';

// #region prueba-validador
it.each([
  [0, 2_000, '2027-01-10', { aplica: true, descuento: Dinero.centavos(500) }],
  [1, 2_000, '2027-01-10', { aplica: false, motivo: 'ya_usado' }],
  [0, 1_000, '2027-01-10', { aplica: false, motivo: 'no_llega_al_minimo' }],
  [0, 2_000, '2027-01-31T23:59Z', { aplica: true, descuento: Dinero.centavos(500) }],   // el último día, entero
  [0, 2_000, '2027-02-01T00:00Z', { aplica: false, motivo: 'vencido' }],
])('usos %i, subtotal %i, fecha %s', (usos, subtotal, fecha, esperado) => {
  expect(new ValidadorDeCupones().validar(hola5, Dinero.centavos(subtotal), usos, new Date(fecha))).toEqual(esperado);
});
// #endregion prueba-validador
