import { OtroRestaurante } from '../errores';
import { Cantidad, Dinero } from './valores';

export interface PlatoDelMenu { id: string; restauranteId: string; nombre: string; precio: Dinero }
export interface ItemDelCarrito { plato: PlatoDelMenu; cantidad: Cantidad }

// #region carrito
export class Carrito {
  private constructor(readonly restauranteId: string | null, private readonly items: ReadonlyMap<string, ItemDelCarrito>) {}

  static vacio() { return new Carrito(null, new Map()); }

  agregar(plato: PlatoDelMenu, cantidad = Cantidad.de(1)): Carrito {
    if (this.restauranteId && plato.restauranteId !== this.restauranteId) throw new OtroRestaurante();
    const items = new Map(this.items);
    const yaHabia = this.items.get(plato.id)?.cantidad.valor ?? 0;
    items.set(plato.id, { plato, cantidad: Cantidad.de(yaHabia + cantidad.valor) });
    return new Carrito(plato.restauranteId, items);
  }

  quitar(platoId: string): Carrito {
    const item = this.items.get(platoId);
    if (!item) return this;
    const items = new Map(this.items);
    if (item.cantidad.valor > 1) items.set(platoId, { ...item, cantidad: Cantidad.de(item.cantidad.valor - 1) });
    else items.delete(platoId);
    return new Carrito(items.size ? this.restauranteId : null, items);
  }

  get lineas() { return [...this.items.values()]; }

  get total(): Dinero {
    return this.lineas.reduce((s, i) => s.sumar(i.plato.precio.por(i.cantidad)), Dinero.cero());
  }

  llegaAlMinimo(minimo: Dinero) { return this.lineas.length > 0 && !this.total.esMenorQue(minimo); }
}
// #endregion carrito
