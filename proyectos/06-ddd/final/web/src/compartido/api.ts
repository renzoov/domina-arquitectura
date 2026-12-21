import type { AppTipo } from '@pedidos/api';   // solo el tipo: de la API no llega ni una línea de código
import { hc } from 'hono/client';

/** El cliente de Hono conoce las rutas, los cuerpos y las respuestas de la API. No hay DTO escritos a mano. */
export const api = hc<AppTipo>('/', { headers: () => ({ 'x-cliente-id': idDelCliente() }) }).api;
export const comoRestaurante = (id: string) => ({ headers: { 'x-restaurante-id': id } });

/** Devuelve los datos, o lanza un error con el mensaje que mandó la API. */
export async function leer<T>(peticion: Promise<{ ok: boolean; status: number; json(): Promise<T> }>): Promise<T> {
  const r = await peticion.catch(() => { throw new Error('No hay conexión con la plataforma. Inténtalo de nuevo.'); });
  if (r.ok) return r.status === 204 ? (undefined as T) : r.json();
  const cuerpo = await r.json().catch(() => null) as { mensaje?: string } | null;
  throw new Error(cuerpo?.mensaje ?? 'Algo salió mal. Inténtalo de nuevo.');
}

// La autenticación queda fuera de este tema: cada navegador se inventa un identificador y lo recuerda.
function idDelCliente(): string {
  const guardado = localStorage.getItem('pedidos:cliente') ?? crypto.randomUUID();
  localStorage.setItem('pedidos:cliente', guardado);
  return guardado;
}
