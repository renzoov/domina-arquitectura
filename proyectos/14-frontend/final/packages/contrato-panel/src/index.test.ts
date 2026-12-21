// @vitest-environment jsdom
import { expect, it, vi } from 'vitest';
import { avisar, escuchar } from './index';

it('avisa a quien escucha, y deja de hacerlo cuando se va', () => {
  const hacer = vi.fn(), dejar = escuchar('pedido:listo', hacer);
  avisar('pedido:listo', { pedidoId: 'p-42' });
  dejar();
  avisar('pedido:listo', { pedidoId: 'p-43' });
  expect(hacer.mock.calls).toEqual([[{ pedidoId: 'p-42' }]]);
});
it('ignora un aviso que no cumple el contrato', () => {
  const hacer = vi.fn(), dejar = escuchar('pedido:listo', hacer);
  window.dispatchEvent(new CustomEvent('pedido:listo', { detail: { id: 'p-42' } }));
  window.dispatchEvent(new Event('pedido:listo'));
  dejar();
  expect(hacer).not.toHaveBeenCalled();
});
