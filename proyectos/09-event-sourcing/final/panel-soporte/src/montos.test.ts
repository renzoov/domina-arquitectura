import { expect, it } from 'vitest';
import { aCentavos } from './montos';

it.each([['10', 1_000], ['12.5', 1_250], ['12,50', 1_250], ['0.07', 7], ['19.99', 1_999]])('%s son %i centavos', (texto, centavos) => {
  expect(aCentavos(texto)).toBe(centavos);
});
it.each(['', '0', '-5', '1.234', 'diez'])('«%s» no es un monto', (texto) => { expect(aCentavos(texto)).toBeNull(); });
