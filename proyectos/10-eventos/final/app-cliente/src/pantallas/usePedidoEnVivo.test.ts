import { expect, it } from 'vitest';
import { masNuevo } from './usePedidoEnVivo';

it('lo repetido y lo viejo no cambian la pantalla', () => {
  const actual = { version: 5, titulo: 'en camino' };
  expect(masNuevo(actual, { version: 4, titulo: 'en cocina' })).toBe(actual);
  expect(masNuevo(actual, { ...actual })).toBe(actual);
  expect(masNuevo(actual, { version: 6, titulo: 'entregado' }).titulo).toBe('entregado');
  expect(masNuevo(undefined, actual)).toBe(actual);
});
