import { describe, expect, it } from 'vitest';
import { calcularPrecio, cubiertoPorElNuevo, usos } from './fachada';
import * as nuevo from './nuevo';
import { pedidosAlAzar } from './pedidos-al-azar';
import type { PedidoPorCalcular } from './tipos';
import * as viejo from './viejo';

const lineas = [{ platoId: 'pollo', precioCentavos: 855, cantidad: 2 }, { platoId: 'papas', precioCentavos: 350, cantidad: 1 }];

// #region prueba-iguales
describe('reemplazar el cálculo de precios', () => {
  it('el nuevo da lo mismo que el viejo en todo lo que cubre', () => {
    for (const pedido of pedidosAlAzar(5_000, ['porcentaje', 'monto-fijo'])) {
      expect(nuevo.calcular(pedido), JSON.stringify(pedido)).toEqual(viejo.calcular(pedido));
    }
  });
  it('un combo todavía va al viejo, aunque venga con otras promociones', () => {
    const conCombo: PedidoPorCalcular = { lineas, promociones: [{ tipo: 'porcentaje', porcentaje: 10 }, { tipo: 'combo', platos: ['pollo', 'papas'], precioCentavos: 1_000 }] };
    expect(cubiertoPorElNuevo(conCombo)).toBe(false);
    expect(calcularPrecio(conCombo)).toEqual({ subtotalCentavos: 2_060, descuentoCentavos: 205 + 85 });
  });
  it('un tipo que nadie consideró también va al viejo', () => {
    expect(cubiertoPorElNuevo({ lineas, promociones: [{ tipo: 'dos-por-uno' } as never] })).toBe(false);
  });
  it('se puede saber cuánto falta para borrarlo', () => {
    const antes = { ...usos };
    calcularPrecio({ lineas, promociones: [] });
    expect(usos).toEqual({ ...antes, nuevo: antes.nuevo + 1 });
  });
});
// #endregion prueba-iguales

// Lo que se aprendió leyendo el viejo, escrito como reglas
describe('las reglas de las promociones', () => {
  const descuento = (...promociones: PedidoPorCalcular['promociones']) => calcularPrecio({ lineas, promociones }).descuentoCentavos;
  it('se redondea por unidad y hacia abajo', () => expect(descuento({ tipo: 'porcentaje', porcentaje: 10 })).toBe(85 * 2 + 35));
  it('los porcentajes no se acumulan: vale el mejor de cada plato', () =>
    expect(descuento({ tipo: 'porcentaje', porcentaje: 10 }, { tipo: 'porcentaje', porcentaje: 20, platoId: 'papas' })).toBe(85 * 2 + 70));
  it('el mínimo de un monto fijo se mira después de los porcentajes', () => {
    expect(descuento({ tipo: 'monto-fijo', centavos: 300, minimoCentavos: 2_060 })).toBe(300);
    expect(descuento({ tipo: 'monto-fijo', centavos: 300, minimoCentavos: 2_060 }, { tipo: 'porcentaje', porcentaje: 10 })).toBe(205);
  });
  it('nunca se descuenta más de la mitad', () => expect(descuento({ tipo: 'monto-fijo', centavos: 9_000, minimoCentavos: 0 })).toBe(1_030));
});
