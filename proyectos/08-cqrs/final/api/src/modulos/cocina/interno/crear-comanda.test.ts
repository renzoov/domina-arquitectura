import { expect, it } from 'vitest';
import { codigoDe } from './crear-comanda';

it('el código de la comanda es corto y cambia de letra cada cien', () => {
  expect([1, 27, 99, 100, 1_005].map(codigoDe)).toEqual(['A-01', 'A-27', 'A-99', 'B-00', 'A-05']);
});
