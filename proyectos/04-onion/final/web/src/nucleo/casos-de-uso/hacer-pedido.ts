import { NoLlegaAlMinimo } from '../errores';
import type { AlmacenDelCarrito, ApiDePedidos } from '../interfaces';
import { Carrito } from '../modelo/carrito';
import type { Dinero } from '../modelo/valores';

// #region hacer-pedido
export class HacerPedido {
  constructor(private readonly api: ApiDePedidos, private readonly almacen: AlmacenDelCarrito) {}

  async ejecutar(carrito: Carrito, minimo: Dinero, cupon?: string): Promise<{ pedidoId: string }> {
    if (!carrito.llegaAlMinimo(minimo)) throw new NoLlegaAlMinimo('El pedido no llega al mínimo de compra');
    const r = await this.api.enviarPedido(carrito, cupon);
    this.almacen.guardar(Carrito.vacio());          // solo se vacía si el pedido se hizo
    return r;
  }
}
// #endregion hacer-pedido
