// Lo único que comparten el contenedor y las partes del panel.
import { z } from 'zod';
/** Lo que recibe cada parte. Agregar algo es seguro; quitar o renombrar rompe a las que ya están publicadas. */
export interface Contexto { api: string; restauranteId: string; idioma: 'es' }
/** Cada parte publica un `entrada.js` que exporta esto. Devuelve la función que la quita de la pantalla. */
export type Montar = (donde: HTMLElement, ctx: Contexto) => () => void;
const EVENTOS = { 'pedido:listo': z.object({ pedidoId: z.string().min(1) }) };
type Eventos = { [N in keyof typeof EVENTOS]: z.infer<(typeof EVENTOS)[N]> };

/** En pasado y con pocos datos. Quien avisa no sabe quién escucha. */
export const avisar = <N extends keyof Eventos>(nombre: N, detalle: Eventos[N]) => { window.dispatchEvent(new CustomEvent(nombre, { detail: detalle })); };

/** Comprueba lo que llega: lo mandó otro equipo, quizá con otra versión. Devuelve la función que deja de escuchar. */
export function escuchar<N extends keyof Eventos>(_nombre: N, _hacer: (detalle: Eventos[N]) => void): () => void {
  // Falta: escuchar en `window`, comprobar el detalle con EVENTOS, y devolver cómo dejar de escuchar.
  return () => {};
}
