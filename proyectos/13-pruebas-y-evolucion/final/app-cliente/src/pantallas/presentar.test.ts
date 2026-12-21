import { expect, it } from 'vitest';
import { presentar } from './presentar';

const base = { estado: 'aceptado', pago: 'pagado', entrega: null, repartidor: null } as const;

it('dice lo que más le importa al cliente en cada momento', () => {
  expect(presentar({ ...base, pago: 'sin_pagar' }).titulo).toBe('Aceptado: falta el pago para empezar');
  expect(presentar({ ...base, estado: 'en_cocina', entrega: 'en_camino', repartidor: 'Rosa' }).titulo).toBe('Rosa va en camino');
  expect(presentar({ ...base, estado: 'cancelado' })).toEqual({ titulo: 'Pedido cancelado', progreso: 0, pago: 'te devolvimos el dinero' });
});
