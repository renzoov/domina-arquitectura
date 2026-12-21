import type { AppTipo } from '@pedidos/monolito';
import type { AppDeReparto } from '@pedidos/reparto';
import { hc } from 'hono/client';

/** El restaurante que se está atendiendo. En un sistema real saldría de la sesión. */
export const restauranteId = new URLSearchParams(location.search).get('restaurante') ?? '';
const cabeceras = { headers: () => ({ 'x-restaurante-id': restauranteId }) };
const monolito = hc<AppTipo>('/', cabeceras).api;
/** Dos servicios. Para la app es una sola dirección: la puerta de entrada sabe a quién le toca cada ruta. */
export const api = { menu: monolito.menu, pedidos: monolito.pedidos, reparto: hc<AppDeReparto>('/', cabeceras).api.reparto };

/** Devuelve los datos, o lanza un error con el mensaje que mandó la API. */
export async function leer<T>(peticion: Promise<{ ok: boolean; status: number; json(): Promise<T> }>): Promise<T> {
  const r = await peticion.catch(() => { throw new Error('No hay conexión con la plataforma. Inténtalo de nuevo.'); });
  if (r.ok) return r.status === 204 ? (undefined as T) : r.json();
  const cuerpo = await r.json().catch(() => null) as { mensaje?: string } | null;
  throw new Error(cuerpo?.mensaje ?? 'Algo salió mal. Inténtalo de nuevo.');
}
