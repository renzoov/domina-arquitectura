import { expect, it } from 'vitest';
import { presentarSeguimiento } from './presentar-seguimiento';

const base = { restaurante: 'Pizzería La Esquina', total: 'US$ 24.00', lineas: ['2 × Pizza margarita'], cargos: ['Envío: US$ 2.00'], sePuedeCancelar: false, llegada: null };

it('en cocina va por la mitad y no deja cancelar', () => {
  const v = presentarSeguimiento({ ...base, estado: 'en_cocina' });
  expect(v.titulo).toBe('Tu pedido está en cocina');
  expect(v.progreso).toBe(50);
  expect(v.mostrarCancelar).toBe(false);
});

it('un pedido cancelado no tiene progreso', () => {
  expect(presentarSeguimiento({ ...base, estado: 'cancelado' }).progreso).toBe(0);
});

it('muestra cuándo llega si la API lo dice', () => {
  const v = presentarSeguimiento({ ...base, estado: 'pendiente', llegada: 'Llega en 30 a 45 min' });
  expect(v.detalle).toBe('Pizzería La Esquina · US$ 24.00 · Llega en 30 a 45 min');
});
