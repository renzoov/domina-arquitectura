import { beforeEach, expect, it } from 'vitest';
import { useCarrito } from './store';

beforeEach(() => useCarrito.getState().vaciar());
const { agregar, usarCupon } = useCarrito.getState();

it('un carrito es de un solo restaurante', () => {
  agregar('polleria', 'pollo');
  usarCupon({ codigo: 'HOLA5', tipo: 'fijo', valor: 500 });
  agregar('pizzeria', 'casa');
  expect(useCarrito.getState()).toMatchObject({ restauranteId: 'pizzeria', lineas: [{ platoId: 'casa', cantidad: 1 }], cupon: null });
});
it('sobrevive a recargar la página, sin guardar precios', () => {
  agregar('polleria', 'pollo');
  expect(JSON.parse(localStorage.getItem('carrito')!).state).toEqual({ restauranteId: 'polleria', lineas: [{ platoId: 'pollo', cantidad: 1 }], cupon: null });
});
