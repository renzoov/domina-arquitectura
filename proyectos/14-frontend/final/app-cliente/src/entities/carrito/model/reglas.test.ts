import { expect, it } from 'vitest';
import { agregarLinea, conPrecios, MAXIMO, quitarLinea, totalCentavos, type Linea } from './reglas';

const platos = [{ id: 'pizza', nombre: 'Pizza', precioCentavos: 1_250, disponible: true }, { id: 'sopa', nombre: 'Sopa', precioCentavos: 700, disponible: false }];

// #region prueba-reglas
it('la misma pizza dos veces es una línea', () => {
  const una = agregarLinea([], 'pizza');
  expect(agregarLinea(una, 'pizza')).toEqual([{ platoId: 'pizza', cantidad: 2 }]);
  expect(una).toEqual([{ platoId: 'pizza', cantidad: 1 }]);              // la de antes no cambió
});
it('quitar la última la saca de la lista', () => expect(quitarLinea([{ platoId: 'pizza', cantidad: 1 }], 'pizza')).toEqual([]));
it('hay un máximo por plato', () => {
  let l: Linea[] = [];
  for (let i = 0; i < MAXIMO + 3; i++) l = agregarLinea(l, 'pizza');
  expect(l[0]!.cantidad).toBe(MAXIMO);
});
it('usa los precios de ahora, y se olvida de lo agotado', () => {
  expect(conPrecios([{ platoId: 'pizza', cantidad: 2 }, { platoId: 'sopa', cantidad: 1 }], platos)).toEqual([{ platoId: 'pizza', cantidad: 2, nombre: 'Pizza', precioCentavos: 1_250 }]);
});
it('un cupón nunca deja el total por debajo de cero', () => {
  const lineas = conPrecios([{ platoId: 'pizza', cantidad: 1 }], platos);
  expect(totalCentavos(lineas)).toBe(1_250);
  expect(totalCentavos(lineas, { codigo: 'DIEZ', tipo: 'porcentaje', valor: 10 })).toBe(1_125);
  expect(totalCentavos(lineas, { codigo: 'MIL', tipo: 'fijo', valor: 99_999 })).toBe(0);
});
// #endregion prueba-reglas
