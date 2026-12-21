import { expect, it } from 'vitest';
import { Dinero, DineroInvalido, llegaAlMinimo } from './index';

it('se compara por valor y suma sin errores de decimales', () => {
  expect(Dinero.dolares(10).esIgualA(Dinero.centavos(1_000))).toBe(true);
  expect(Dinero.dolares(0.1).mas(Dinero.dolares(0.2)).toString()).toBe('US$ 0.30');
});

it('no cambia: cada operación devuelve otro', () => {
  const diez = Dinero.dolares(10);
  diez.mas(Dinero.dolares(5));
  expect(diez.centavos).toBe(1_000);
  expect(() => { (diez as { centavos: number }).centavos = 1; }).toThrow(TypeError);
});

it('no existe un monto negativo ni con medio centavo', () => {
  expect(() => Dinero.dolares(1).menos(Dinero.dolares(2))).toThrow(DineroInvalido);
  expect(() => Dinero.centavos(1.5)).toThrow(DineroInvalido);
});

it('llega al mínimo si es igual o mayor', () => {
  expect([1_999, 2_000].map((c) => llegaAlMinimo(Dinero.centavos(c), Dinero.dolares(20)))).toEqual([false, true]);
});
