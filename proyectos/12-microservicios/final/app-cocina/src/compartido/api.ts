import type { AppTipo } from '@pedidos/monolito';
import { hc } from 'hono/client';

/** El restaurante que se está atendiendo. En un sistema real saldría de la sesión. */
export const restauranteId = new URLSearchParams(location.search).get('restaurante') ?? '';
export const api = hc<AppTipo>('/', { headers: () => ({ 'x-restaurante-id': restauranteId }) }).api;

/** Devuelve los datos, o lanza un error con el mensaje que mandó la API. */
export async function leer<T>(peticion: Promise<{ ok: boolean; status: number; json(): Promise<T> }>): Promise<T> {
  const r = await peticion.catch(() => { throw new Error('No hay conexión con la plataforma. Inténtalo de nuevo.'); });
  if (r.ok) return r.status === 204 ? (undefined as T) : r.json();
  const cuerpo = await r.json().catch(() => null) as { mensaje?: string } | null;
  throw new Error(cuerpo?.mensaje ?? 'Algo salió mal. Inténtalo de nuevo.');
}
