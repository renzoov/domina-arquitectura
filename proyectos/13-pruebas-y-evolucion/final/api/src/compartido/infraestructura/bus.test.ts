import { randomUUID } from 'node:crypto';
import { expect, it, vi } from 'vitest';
import { Bus } from './bus';

const log = { info: vi.fn(), error: vi.fn() };
const evento = { tipo: 'PagoConfirmado', version: 1, pedidoId: randomUUID(), montoCentavos: 100, ocurrioEn: new Date().toISOString() } as const;

it('si un módulo falla, los demás reciben igual el evento, y el error se informa al final', async () => {
  const bus = new Bus(log), cocina = vi.fn(async () => {});
  bus.al('PagoConfirmado', 'notificaciones', async () => { throw new Error('sin correo'); });
  bus.al('PagoConfirmado', 'cocina', cocina);
  await expect(bus.publicar(evento)).rejects.toThrow(AggregateError);
  expect(cocina).toHaveBeenCalledWith(evento);
  expect(log.error).toHaveBeenCalledWith(expect.objectContaining({ modulo: 'notificaciones', pedidoId: evento.pedidoId }), 'falló un manejador');
});

it('quien solo mira deja de recibir cuando se va', async () => {
  const bus = new Bus(log), panel = vi.fn();
  const irse = bus.alTodos(panel);
  await bus.publicar(evento);
  irse();
  await bus.publicar(evento);
  expect(panel).toHaveBeenCalledTimes(1);
});
