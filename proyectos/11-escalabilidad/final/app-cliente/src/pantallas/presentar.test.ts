import { expect, it } from 'vitest';
import { presentar, type Paso } from './presentar';

const paso = (nombre: Paso['nombre'], minuto: number): Paso => ({ nombre, en: `2026-12-14T18:${minuto}:00.000Z` });
const base = { pago: 'pagado', cierre: null, repartidor: 'Rosa' } as const;

it('ordena los pasos por la hora en que ocurrieron, aunque lleguen desordenados', () => {
  const { titulo, pasos } = presentar({ ...base, pasos: [paso('en_camino', 21), paso('recibido', 10), paso('aceptado', 12)] });
  expect(titulo).toBe('Tu pedido va en camino');
  expect(pasos.map((p) => p.texto)).toEqual(['Recibido', 'Aceptado', 'En camino con Rosa']);
});

it('dice lo que más le importa al cliente', () => {
  expect(presentar({ ...base, pago: 'sin_pagar', pasos: [paso('recibido', 10), paso('aceptado', 12)] }).titulo).toBe('Aceptado: falta el pago para empezar');
  expect(presentar({ ...base, cierre: 'cancelado', pago: 'por_devolver', pasos: [paso('recibido', 10)] })).toMatchObject({ titulo: 'Pedido cancelado', pago: 'estamos devolviéndote el dinero' });
  expect(presentar({ ...base, cancelando: true, pasos: [paso('recibido', 10)] }).titulo).toContain('Cancelando');
});
