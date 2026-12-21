/** El único lugar que sabe hablar con el BFF. Nadie más usa fetch. */
export class ErrorDelServidor extends Error { constructor(mensaje: string, readonly estado: number) { super(mensaje); } }

export async function pedir<T>(ruta: string, opciones: { metodo?: string; cuerpo?: unknown } = {}): Promise<T> {
  const r = await fetch(`/bff${ruta}`, { method: opciones.metodo ?? 'GET', body: opciones.cuerpo === undefined ? undefined : JSON.stringify(opciones.cuerpo), headers: { 'content-type': 'application/json' } })
    .catch(() => { throw new ErrorDelServidor('No hay conexión. Inténtalo de nuevo', 0); });
  if (r.ok) return (r.status === 204 ? undefined : await r.json()) as T;
  const cuerpo = await r.json().catch(() => null) as { mensaje?: string } | null;
  throw new ErrorDelServidor(cuerpo?.mensaje ?? 'Algo salió mal', r.status);
}
