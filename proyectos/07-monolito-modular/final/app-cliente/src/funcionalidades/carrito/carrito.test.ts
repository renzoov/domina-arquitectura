import { expect, it } from 'vitest';
import { agregar, quitar, resumir } from './carrito';

const jugo = { platoId: 'jugo', nombre: 'Jugo', precioCentavos: 999 };

it('suma en centavos enteros y dice cuánto falta para el mínimo', () => {
  const tres = agregar(agregar(agregar([], jugo), jugo), jugo);
  expect(resumir(tres, 3_000).subtotal.toString()).toBe('US$ 29.97');
  expect(resumir(tres, 3_000).falta?.toString()).toBe('US$ 0.03');
  expect(resumir(tres, 2_997).falta).toBeNull();
});

it('no pasa de 20, y quitar el último lo saca', () => {
  let lineas = agregar([], jugo);
  for (let i = 0; i < 25; i++) lineas = agregar(lineas, jugo);
  expect(lineas[0]?.cantidad).toBe(20);
  expect(quitar(agregar([], jugo), 'jugo')).toEqual([]);
});
