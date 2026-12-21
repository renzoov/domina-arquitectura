import { describe, expect, it } from 'vitest';
import { polleria } from '../../../pruebas/constructores';
import { Cantidad } from './cantidad';
import { Dinero } from './dinero';
import { CantidadInvalida, MontoInvalido, PlatoNoDisponible } from './errores';

describe('Dinero y Cantidad', () => {
  it('no aceptan valores sin sentido', () => {
    expect(() => Dinero.centavos(-1)).toThrow(MontoInvalido);
    expect(() => Dinero.centavos(10.5)).toThrow(MontoInvalido);
    expect(() => Cantidad.de(0)).toThrow(CantidadInvalida);
    expect(() => Cantidad.de(51)).toThrow(CantidadInvalida);
  });

  it('multiplicar por una cantidad da un dinero nuevo', () => {
    const precio = Dinero.centavos(850);
    expect(precio.por(Cantidad.de(3)).centavos).toBe(2550);
    expect(precio.centavos).toBe(850);
  });
});

describe('Restaurante', () => {
  it('está abierto entre su apertura y su cierre', () => {
    const r = polleria({ abre: 12 * 60, cierra: 23 * 60 });
    expect(r.estaAbierto(12 * 60)).toBe(true);
    expect(r.estaAbierto(23 * 60)).toBe(false);
    expect(r.estaAbierto(3 * 60)).toBe(false);
  });

  it('si cierra después de medianoche, sigue abierto de madrugada', () => {
    const r = polleria({ abre: 20 * 60, cierra: 2 * 60 });
    expect(r.estaAbierto(23 * 60)).toBe(true);
    expect(r.estaAbierto(60)).toBe(true);
    expect(r.estaAbierto(3 * 60)).toBe(false);
  });

  it('llegar justo al mínimo basta', () => {
    expect(polleria({ minimo: 2400 }).aceptaTotal(Dinero.centavos(2400))).toBe(true);
    expect(polleria({ minimo: 2400 }).aceptaTotal(Dinero.centavos(2399))).toBe(false);
  });

  it('un plato que no está en el menú no existe', () => {
    expect(() => polleria().plato('otro')).toThrow(PlatoNoDisponible);
  });
});
