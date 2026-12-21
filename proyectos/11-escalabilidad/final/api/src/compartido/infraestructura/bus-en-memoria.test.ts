import { randomUUID } from 'node:crypto';
import { expect, it, vi } from 'vitest';
import type { Sobre } from './bus';
import { BusEnMemoria } from './bus-en-memoria';
import { CadenaDemasiadoLarga, origenActual } from './contexto';

const log = { info: vi.fn(), error: vi.fn() };
const mensaje = { tipo: 'PagoConfirmado', version: 1, pedidoId: randomUUID(), montoCentavos: 100, ocurrioEn: new Date().toISOString() } as const;
const sobre: Sobre = { id: 'pagos:1', correlacion: mensaje.pedidoId, causa: null, profundidad: 0, mensaje };

it('si un módulo falla, los demás reciben igual el evento, y el error se informa al final', async () => {
  const bus = new BusEnMemoria(log), cocina = vi.fn(async () => {});
  bus.al('PagoConfirmado', 'notificaciones', async () => { throw new Error('sin correo'); });
  bus.al('PagoConfirmado', 'cocina', cocina);
  await expect(bus.publicar(sobre)).rejects.toThrow(AggregateError);
  expect(cocina).toHaveBeenCalledWith(mensaje, sobre);
  expect(log.error).toHaveBeenCalledWith(expect.objectContaining({ modulo: 'notificaciones', correlacion: mensaje.pedidoId }), 'falló un manejador');
});

it('quien solo mira deja de recibir cuando se va, y no ve los comandos', async () => {
  const bus = new BusEnMemoria(log), panel = vi.fn();
  const irse = bus.alTodos(panel);
  await bus.publicar(sobre);
  await bus.publicar({ ...sobre, mensaje: { tipo: 'AnularComanda', version: 1, pedidoId: mensaje.pedidoId, ocurrioEn: mensaje.ocurrioEn } });
  irse();
  await bus.publicar(sobre);
  expect(panel).toHaveBeenCalledTimes(1);
});

it('un comando solo lo atiende su destinatario', () => {
  expect(() => new BusEnMemoria(log).al('Reembolsar', 'cocina', async () => {})).toThrow('es para pagos');
});

// #region prueba-ciclos
it('lo que nace al atender un mensaje sabe quién lo causó, y una cadena sin fin se corta', async () => {
  const bus = new BusEnMemoria(log), origenes: unknown[] = [];
  bus.al('PagoConfirmado', 'cocina', async () => { origenes.push(origenActual()); });
  await bus.publicar({ ...sobre, profundidad: 3 });
  expect(origenes).toEqual([{ causa: 'pagos:1', profundidad: 4 }]);
  await expect(bus.publicar({ ...sobre, profundidad: 20 })).rejects.toMatchObject({ errors: [expect.any(CadenaDemasiadoLarga)] });
});
// #endregion prueba-ciclos
