import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { afterEach, expect, it, vi } from 'vitest';
import { useSeguimiento } from './useSeguimiento';

class ConexionFalsa {
  static abiertas: ConexionFalsa[] = [];
  onopen?: () => void; onmessage?: (m: { data: string }) => void; onerror?: () => void; cerrada = false;
  constructor(readonly url: string) { ConexionFalsa.abiertas.push(this); }
  close() { this.cerrada = true; }
}
afterEach(() => { vi.unstubAllGlobals(); ConexionFalsa.abiertas = []; });

const cliente = new QueryClient();
const envolver = ({ children }: { children: ReactNode }) => <QueryClientProvider client={cliente}>{children}</QueryClientProvider>;

// #region prueba-seguimiento
it('muestra lo que llega, avisa si se corta, y cierra la conexión al salir', async () => {
  vi.stubGlobal('EventSource', ConexionFalsa);
  vi.stubGlobal('fetch', async () => Response.json({ estado: 'confirmado' }));
  const { result, rerender, unmount } = renderHook(({ id }) => useSeguimiento(id), { wrapper: envolver, initialProps: { id: 'p-1' } });
  await waitFor(() => expect(ConexionFalsa.abiertas).toHaveLength(1));
  const primera = ConexionFalsa.abiertas[0]!;
  act(() => { primera.onmessage!({ data: '{"estado":"en_cocina"}' }); primera.onerror!(); });
  expect(result.current).toMatchObject({ pedido: { estado: 'en_cocina' }, enVivo: false });

  rerender({ id: 'p-2' });
  await waitFor(() => expect(ConexionFalsa.abiertas).toHaveLength(2));
  expect(primera.cerrada).toBe(true);
  unmount();
  expect(ConexionFalsa.abiertas[1]!.cerrada).toBe(true);
});
// #endregion prueba-seguimiento
