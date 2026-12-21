import type { AppDeReparto } from '@pedidos/reparto';
import { hc } from 'hono/client';

/** Quién reparte. En un sistema real saldría de la sesión. */
export const repartidorId = new URLSearchParams(location.search).get('repartidor') ?? '';
export const api = hc<AppDeReparto>('/', { headers: () => ({ 'x-repartidor-id': repartidorId }) }).api;

/** Devuelve los datos, o lanza un error con el mensaje que mandó la API. */
export async function leer<T>(peticion: Promise<{ ok: boolean; status: number; json(): Promise<T> }>): Promise<T> {
  const r = await peticion.catch(() => { throw new Error('No hay conexión con la plataforma. Inténtalo de nuevo.'); });
  if (r.ok) return r.status === 204 ? (undefined as T) : r.json();
  const cuerpo = await r.json().catch(() => null) as { mensaje?: string } | null;
  throw new Error(cuerpo?.mensaje ?? 'Algo salió mal. Inténtalo de nuevo.');
}
