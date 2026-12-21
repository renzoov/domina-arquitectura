import { describe, expect, it } from 'vitest';
import { Dinero } from '../src/dominio/modelo';
import { CalculadoraDeEnvio } from '../src/dominio/servicios/calculadora-de-envio';
import { unRestaurante } from './constructores';

// #region prueba-calculadora
describe('CalculadoraDeEnvio', () => {
  const costo = (subtotal: number, km: number) =>
    new CalculadoraDeEnvio().costo(Dinero.centavos(subtotal), unRestaurante({ tarifaPorKm: 150 }), km).centavos;

  it('es gratis desde US$ 30.00, ni un centavo antes', () => {
    expect(costo(3_000, 4)).toBe(0);
    expect(costo(2_999, 4)).toBe(600);
  });
  it('cobra el mínimo de US$ 2.00 en distancias cortas', () => {
    expect(costo(1_200, 0.5)).toBe(200);
  });
});
// #endregion prueba-calculadora
