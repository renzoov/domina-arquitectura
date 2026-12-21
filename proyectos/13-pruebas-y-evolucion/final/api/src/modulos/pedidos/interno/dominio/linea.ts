import type { Dinero } from '@pedidos/compartido';
import type { PlatoId } from '../../../../compartido/dominio/ids';
import type { Cantidad } from './cantidad';

/** Vive dentro del pedido. El nombre y el precio se copian del menú: si mañana cambian, el pedido no. */
export class Linea {
  constructor(readonly platoId: PlatoId, readonly nombre: string, readonly precio: Dinero, readonly cantidad: Cantidad) {}
  get subtotal(): Dinero { return this.precio.por(this.cantidad.valor); }
}
