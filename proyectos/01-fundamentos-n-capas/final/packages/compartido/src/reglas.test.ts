import { describe, expect, it } from 'vitest';
import { aHora, calcularTotal, formatearDolares, llegaAlMinimo, puedeCancelarse } from './index';

describe('reglas compartidas', () => {
  it('el total suma precio por cantidad', () => {
    expect(calcularTotal([{ precio: 1500, cantidad: 2 }, { precio: 800, cantidad: 1 }])).toBe(3800);
  });
  it('llegar justo al mínimo alcanza', () => expect(llegaAlMinimo(1000, 1000)).toBe(true));
  it('un centavo menos no alcanza', () => expect(llegaAlMinimo(999, 1000)).toBe(false));
  it('solo se cancela lo pendiente', () => {
    expect(puedeCancelarse({ estado: 'pendiente' })).toBe(true);
    expect(puedeCancelarse({ estado: 'en_cocina' })).toBe(false);
  });
});

describe('formato', () => {
  it('muestra dólares con dos decimales', () => expect(formatearDolares(4590)).toBe('US$ 45.90'));
  it('muestra la hora con dos dígitos', () => expect(aHora(12 * 60 + 5)).toBe('12:05'));
});
