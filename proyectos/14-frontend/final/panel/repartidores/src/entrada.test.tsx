// @vitest-environment jsdom
import { avisar } from '@pedidos/contrato-panel';
import { act } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { montar } from './entrada';

afterEach(() => vi.unstubAllGlobals());

// #region prueba-montar
/** La parte se prueba por su contrato, igual que la usa el contenedor. */
it('se monta, resalta lo que recién está listo, y al irse no deja nada', async () => {
  let peticiones = 0;
  vi.stubGlobal('fetch', async () => { peticiones++; return Response.json([{ pedidoId: 'p-42', estado: 'listo', platos: 2, repartidor: null }]); });
  const donde = document.createElement('div');
  let desmontar!: () => void;
  await act(async () => { desmontar = montar(donde, { api: '/api', restauranteId: 'r', idioma: 'es' }); });
  expect(donde.textContent).not.toContain('recién listo');
  await act(async () => avisar('pedido:listo', { pedidoId: 'p-42' }));
  expect(donde.textContent).toContain('recién listo');

  await act(async () => desmontar());
  const antes = peticiones;
  await act(async () => avisar('pedido:listo', { pedidoId: 'p-42' }));
  expect([donde.innerHTML, peticiones]).toEqual(['', antes]);
});
// #endregion prueba-montar
