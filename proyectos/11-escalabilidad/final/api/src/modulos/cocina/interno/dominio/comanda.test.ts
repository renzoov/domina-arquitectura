import { expect, it } from 'vitest';
import { Comanda, TransicionInvalida, type EstadoDeLaComanda } from './comanda';

const ahora = new Date('2026-12-14T18:00Z');
const unaComanda = (estado: EstadoDeLaComanda) => new Comanda('c1', 'r1', estado, 1);

// #region prueba-comandos
it('dada una comanda en preparación, marcarla lista registra ComandaLista', () => {
  const c = unaComanda('en_preparacion');
  c.marcarLista(ahora);
  expect(c.extraerEventos()).toEqual([{ tipo: 'ComandaLista', ocurrioEn: ahora }]);
});

it.each([
  ['aceptar', ['aceptada', 'en_preparacion', 'lista', 'descartada']],
  ['iniciar', ['pendiente', 'en_preparacion', 'lista', 'descartada']],
  ['marcarLista', ['pendiente', 'aceptada', 'descartada']],
] as const)('%s solo se puede desde su paso', (accion, prohibidos) => {
  for (const estado of prohibidos) expect(() => unaComanda(estado)[accion](ahora), estado).toThrow(TransicionInvalida);
});

it('marcarla lista dos veces no es un error, y no avisa otra vez', () => {
  const c = unaComanda('lista');
  c.marcarLista(ahora);
  expect(c.extraerEventos()).toEqual([]);
});

it('si el pedido se cancela con la cocina en marcha, la comanda sigue', () => {
  const c = unaComanda('en_preparacion');
  expect(c.descartar(ahora)).toBe(false);
  expect([c.estado, c.extraerEventos()]).toEqual(['en_preparacion', []]);
});
// #endregion prueba-comandos
