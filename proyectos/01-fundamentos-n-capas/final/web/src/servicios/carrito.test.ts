import { expect, it } from 'vitest';
import { agregar, carritoVacio, falta, puedePedir, quitar, total } from './carrito';

const pizza = { id: 'pizza', nombre: 'Pizza margarita', precio: 1200 };
const vacio = carritoVacio({ id: 'r1', minimoDeCompra: 2000 });

it('agregar dos veces el mismo plato suma la cantidad', () => {
  const c = agregar(agregar(vacio, pizza), pizza);
  expect(c.lineas).toHaveLength(1);
  expect(total(c)).toBe(2400);
});

it('no se puede pedir vacío ni por debajo del mínimo', () => {
  const una = agregar(vacio, pizza);
  expect(puedePedir(vacio)).toBe(false);
  expect(puedePedir(una)).toBe(false);
  expect(falta(una)).toBe(800);
  expect(puedePedir(agregar(una, pizza))).toBe(true);
});

it('quitar el último saca la línea, y no cambia el carrito original', () => {
  const una = agregar(vacio, pizza);
  expect(quitar(una, 'pizza').lineas).toEqual([]);
  expect(una.lineas).toHaveLength(1);
});
