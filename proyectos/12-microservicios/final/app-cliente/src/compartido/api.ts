import type { AppTipo } from '@pedidos/monolito';   // solo el tipo: del servidor no llega ni una línea de código
import { hc } from 'hono/client';

// #region leer-otra-vez
/** Si una copia muere a mitad de una respuesta, el balanceador ya no puede pasarla a otra. Leer dos veces no hace daño, así que se pregunta
 *  de nuevo. Lo que cambia algo no se repite solo: para eso está la clave de cada pedido. */
const pedirDeNuevoSiSeCorta: typeof fetch = async (ruta, opciones) => {
  const leer = (opciones?.method ?? 'GET') === 'GET';
  const r = await fetch(ruta, opciones).catch((e: unknown) => { if (!leer) throw e; return null; });
  return r && !(leer && [502, 504].includes(r.status)) ? r : fetch(ruta, opciones);
};
// #endregion leer-otra-vez

export const api = hc<AppTipo>('/', { headers: () => ({ 'x-cliente-id': idDelCliente() }), fetch: pedirDeNuevoSiSeCorta }).api;

/** Devuelve los datos, o lanza un error con el mensaje que mandó la API. */
export async function leer<T>(peticion: Promise<{ ok: boolean; status: number; json(): Promise<T> }>): Promise<T> {
  const r = await peticion.catch(() => { throw new Error('No hay conexión con la plataforma. Inténtalo de nuevo.'); });
  if (r.ok) return r.status === 204 ? (undefined as T) : r.json();
  const cuerpo = await r.json().catch(() => null) as { mensaje?: string } | null;
  throw new Error(cuerpo?.mensaje ?? 'Algo salió mal. Inténtalo de nuevo.');
}

// La autenticación queda fuera de este tema: cada navegador se inventa un identificador y lo recuerda.
export function idDelCliente(): string {
  const guardado = localStorage.getItem('pedidos:cliente') ?? crypto.randomUUID();
  localStorage.setItem('pedidos:cliente', guardado);
  return guardado;
}
