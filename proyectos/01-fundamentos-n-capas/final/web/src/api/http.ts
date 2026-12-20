import { idDelCliente } from './cliente';
import { ErrorDeNegocio, ErrorDeRed, NoEncontrado } from './errores';

const BASE: string = import.meta.env.VITE_API_URL ?? '/api';

// #region pedir
export async function pedir<T>(ruta: string, opciones: RequestInit = {}): Promise<T> {
  let r: Response;
  try {
    r = await fetch(`${BASE}${ruta}`, {
      ...opciones,
      headers: { 'Content-Type': 'application/json', 'x-cliente-id': idDelCliente(), ...opciones.headers },
    });
  } catch {
    throw new ErrorDeRed();                              // sin conexión
  }
  if (r.status === 404) throw new NoEncontrado();
  if (r.status === 422) throw new ErrorDeNegocio((await r.json()).mensaje);
  if (!r.ok) throw new Error('Algo salió mal en la plataforma. Inténtalo de nuevo.');
  return r.json() as Promise<T>;
}
// #endregion pedir
