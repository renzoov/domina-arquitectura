import { expect, it } from 'vitest';
import { presentarSeguimiento } from './presentar-seguimiento';

const base = { restaurante: 'Pizzería La Esquina', total: 'US$ 24.00', lineas: ['2 × Pizza margarita'], sePuedeCancelar: false };

it('en cocina va por la mitad y no deja cancelar', () => {
  const v = presentarSeguimiento({ ...base, estado: 'en_cocina' });
  expect(v.titulo).toBe('Tu pedido está en cocina');
  expect(v.progreso).toBe(50);
  expect(v.mostrarCancelar).toBe(false);
});

it('un pedido cancelado no tiene progreso', () => {
  expect(presentarSeguimiento({ ...base, estado: 'cancelado' }).progreso).toBe(0);
});
