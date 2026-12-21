import { enDolares, type Plato } from './carrito';
import type { Carrito } from './mvc';

// #region mvp
/** Lo que se le puede pedir a una pantalla, sea la que sea. */
export interface VistaDelCarrito { mostrarTotal(texto: string): void; mostrarError(texto: string): void }

/** Decide todo lo que se ve, y no conoce el DOM. */
export class PresentadorCarrito {
  constructor(private vista: VistaDelCarrito, private carrito: Carrito) {}
  alAgregar(p: Plato) {
    if (!p.disponible) return this.vista.mostrarError('Ese plato se agotó');
    this.carrito.agregar(p);
    this.vista.mostrarError('');
    this.vista.mostrarTotal(enDolares(this.carrito.total()));
  }
}
// #endregion mvp
