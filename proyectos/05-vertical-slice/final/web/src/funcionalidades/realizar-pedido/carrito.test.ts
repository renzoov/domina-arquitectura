import { expect, it } from 'vitest';
import { agregar, quitar, recuperar, subtotal, vacio } from './carrito';

const pizza = { id: 'pizza', nombre: 'Pizza', precioCentavos: 1_200 };

it('agregar el mismo plato suma la cantidad, y quitar el último lo saca', () => {
  const dos = agregar(agregar(vacio('r-1'), pizza), pizza);
  expect(dos.items).toEqual([{ plato: pizza, cantidad: 2 }]);
  expect(subtotal(dos)).toBe(2_400);
  expect(quitar(quitar(dos, 'pizza'), 'pizza').items).toEqual([]);
});

it('no recupera el carrito de otro restaurante ni datos rotos', () => {
  const guardado = JSON.stringify(agregar(vacio('r-1'), pizza));
  expect(recuperar('r-1', { getItem: () => guardado }).items).toHaveLength(1);
  expect(recuperar('r-2', { getItem: () => guardado }).items).toEqual([]);
  expect(recuperar('r-1', { getItem: () => '{roto' }).items).toEqual([]);
});
