import { Carrito } from './carrito';
import { NoLlegaAlMinimo } from './errores';
import type { AlmacenDelCarrito, ApiDePedidos, EstadoParaMostrar } from './puertos';
import type { Dinero } from './valores';

// Los casos de uso de la app: TypeScript puro, sin React ni fetch. Reciben sus puertos al crearse.

// #region hacer-pedido
export class HacerPedido {
  constructor(private readonly api: ApiDePedidos, private readonly almacen: AlmacenDelCarrito) {}

  async ejecutar(carrito: Carrito, minimo: Dinero): Promise<{ pedidoId: string }> {
    if (!carrito.llegaAlMinimo(minimo)) throw new NoLlegaAlMinimo('El pedido no llega al mínimo de compra');
    const r = await this.api.enviarPedido(carrito);
    this.almacen.guardar(Carrito.vacio());          // solo se vacía si el pedido se hizo
    return r;
  }
}
// #endregion hacer-pedido

export class SeguirPedido {
  constructor(private readonly api: ApiDePedidos) {}
  ejecutar(pedidoId: string): Promise<EstadoParaMostrar> { return this.api.verEstado(pedidoId); }
}

export class CancelarPedido {
  constructor(private readonly api: ApiDePedidos) {}
  ejecutar(pedidoId: string): Promise<void> { return this.api.cancelar(pedidoId); }
}
