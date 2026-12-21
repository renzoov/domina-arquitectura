import type { Cantidad } from './cantidad';
import type { Dinero } from './dinero';

// #region linea-de-pedido
/** Un plato del pedido. El nombre y el precio se copian del menú: si mañana cambian, el pedido no. */
export class LineaDePedido {
  private constructor(
    readonly platoId: string,
    readonly nombre: string,
    readonly cantidad: Cantidad,
    readonly precio: Dinero,
  ) {}

  static nueva(platoId: string, nombre: string, cantidad: Cantidad, precio: Dinero) {
    return new LineaDePedido(platoId, nombre, cantidad, precio);
  }
  /** Para los adaptadores que leen una línea ya guardada: mismos datos, sin volver a validarlos contra el menú. */
  static reconstruir(platoId: string, nombre: string, cantidad: Cantidad, precio: Dinero) {
    return new LineaDePedido(platoId, nombre, cantidad, precio);
  }

  get subtotal(): Dinero { return this.precio.por(this.cantidad.valor); }
}
// #endregion linea-de-pedido
