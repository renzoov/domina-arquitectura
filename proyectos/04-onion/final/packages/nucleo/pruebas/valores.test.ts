import { describe, expect, it } from 'vitest';
import { CantidadInvalida, CuponInvalido, MontoInvalido, PlatoNoDisponible, UbicacionInvalida } from '../src/dominio/errores';
import { Cantidad, Cupon, Dinero, Ubicacion } from '../src/dominio/modelo';
import { hola5, unRestaurante } from './constructores';

describe('Los valores del modelo', () => {
  it('no aceptan datos sin sentido', () => {
    expect(() => Dinero.centavos(-1)).toThrow(MontoInvalido);
    expect(() => Dinero.centavos(10.5)).toThrow(MontoInvalido);
    expect(() => Dinero.centavos(100).restar(Dinero.centavos(101))).toThrow(MontoInvalido);
    expect(() => Cantidad.de(0)).toThrow(CantidadInvalida);
    expect(() => Ubicacion.en(91, 0)).toThrow(UbicacionInvalida);
    expect(() => Ubicacion.en(Number.NaN, 0)).toThrow(UbicacionInvalida);
  });

  it('Dinero redondea al centavo más cercano, y en un solo lugar', () => {
    expect(Dinero.centavos(150).por(3.37).centavos).toBe(506);   // 505,5
    expect(Dinero.centavos(850).por(3).centavos).toBe(2_550);
  });
});

describe('Cupon', () => {
  it('no puede descontar más de lo que pide como mínimo', () => {
    expect(() => Cupon.crear({ codigo: 'MAL', descuento: Dinero.centavos(2_000), minimo: Dinero.centavos(1_500), valeHasta: new Date() })).toThrow(CuponInvalido);
  });

  it('llegar justo al mínimo basta', () => {
    expect(hola5.llegaAlMinimo(Dinero.centavos(1_500))).toBe(true);
    expect(hola5.llegaAlMinimo(Dinero.centavos(1_499))).toBe(false);
  });
});

describe('Restaurante', () => {
  it('está abierto entre su apertura y su cierre, también si cierra después de medianoche', () => {
    const deDia = unRestaurante({ abre: 12 * 60, cierra: 23 * 60 });
    expect([12 * 60, 23 * 60, 3 * 60].map((m) => deDia.estaAbierto(m))).toEqual([true, false, false]);
    const deNoche = unRestaurante({ abre: 20 * 60, cierra: 2 * 60 });
    expect([23 * 60, 60, 3 * 60].map((m) => deNoche.estaAbierto(m))).toEqual([true, true, false]);
  });

  it('un plato que no está en el menú no existe', () => {
    expect(() => unRestaurante().plato('otro')).toThrow(PlatoNoDisponible);
  });
});
