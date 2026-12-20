import { describe, expect, it } from 'vitest';
import { estaAbierto } from '../src/negocio/reglas';
import { hora, laEsquina } from './ayudas';

// #region prueba-reglas
describe('estaAbierto', () => {
  it('abre justo a las 12:00', () => expect(estaAbierto(laEsquina, hora('12:00'))).toBe(true));
  it('a las 23:00 ya cerró', () => expect(estaAbierto(laEsquina, hora('23:00'))).toBe(false));
  it('a las 11:59 todavía no abrió', () => expect(estaAbierto(laEsquina, hora('11:59'))).toBe(false));
});

describe('estaAbierto, si cierra después de medianoche', () => {
  const bar = { abre: 18 * 60, cierra: 2 * 60 };
  it.each([['17:59', false], ['18:00', true], ['23:59', true], ['01:59', true], ['02:00', false]] as const)(
    'a las %s: %s', (h, abierto) => expect(estaAbierto(bar, hora(h))).toBe(abierto),
  );
});
// #endregion prueba-reglas

it('un restaurante de 24 horas está siempre abierto', () => {
  const siempre = { abre: 0, cierra: 24 * 60 };
  expect(estaAbierto(siempre, hora('00:00'))).toBe(true);
  expect(estaAbierto(siempre, hora('23:59'))).toBe(true);
});
