import { enDolares, type Plato } from './carrito';
import type { Carrito } from './mvc';
/** Lo que se le puede pedir a una pantalla, sea la que sea. */
export interface VistaDelCarrito { mostrarTotal(texto: string): void; mostrarError(texto: string): void }

/** Decide todo lo que se ve, y no conoce el DOM. */
export class PresentadorCarrito {
  constructor(private vista: VistaDelCarrito, private carrito: Carrito) {}
  alAgregar(p: Plato) {
    // Falta: si está agotado, un error, y el carrito no se toca. Si no, agregarlo y mostrar el total. Todo a través de `vista`.
    void [p, this.vista, this.carrito, enDolares];
  }
}
