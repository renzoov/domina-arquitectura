import { expect, it } from 'vitest';
import { Horario } from './horario';

const viernes19a02 = Horario.de([{ dia: 5, abre: 19 * 60, cierra: 2 * 60 }]);

it.each([
  ['viernes 18:59', 5, 18 * 60 + 59, false],
  ['viernes 19:00', 5, 19 * 60, true],
  ['sábado 01:00', 6, 60, true],            // sigue el turno del viernes
  ['sábado 02:00', 6, 120, false],
  ['viernes 01:00', 5, 60, false],          // el jueves no abrió
])('%s', (_cuando, dia, minutos, abierto) => {
  expect(viernes19a02.abiertoA({ dia, minutos })).toBe(abierto);
});
