import { agregarLinea, enDolares, totalDe, type Linea, type Plato } from './carrito';

// #region mvc
/** Modelo: tiene los datos y avisa cuando cambian. No sabe quién lo mira. */
export class Carrito {
  private lineas: Linea[] = [];
  private oyentes: (() => void)[] = [];
  agregar(p: Plato) { this.lineas = agregarLinea(this.lineas, p); for (const f of this.oyentes) f(); }
  total() { return totalDe(this.lineas); }
  observar(f: () => void) {
    this.oyentes.push(f);
    return () => { this.oyentes = this.oyentes.filter((o) => o !== f); };
  }
}
/** Vista: lee el modelo y se dibuja. */
export class VistaCarrito {
  private darDeBaja: () => void;
  constructor(private carrito: Carrito, private el: HTMLElement) { this.darDeBaja = carrito.observar(() => this.dibujar()); this.dibujar(); }
  dibujar() { this.el.textContent = enDolares(this.carrito.total()); }
  quitar() { this.darDeBaja(); this.el.remove(); }
}
/** Controlador: traduce lo que hizo la persona en un cambio del modelo. */
export class ControladorCarrito {
  constructor(private carrito: Carrito) {}
  alAgregar(p: Plato) { if (p.disponible) this.carrito.agregar(p); }
}
// #endregion mvc
