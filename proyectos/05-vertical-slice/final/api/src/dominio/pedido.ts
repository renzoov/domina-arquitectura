import { Dinero } from './dinero';
import { DescuentoInvalido, NoLlegaAlMinimo, NoSePuedeCancelar, NoSePuedeModificar, PedidoConCupon, RestauranteCerrado } from './errores';
import type { EstadoDelPedido } from './estado';
import type { Linea, Restaurante } from './restaurante';

/** Lo que una rebanada lee de la base para que el pedido decida. No hacen falta las líneas. */
export interface DatosDelPedido { id: string; estado: EstadoDelPedido; subtotalCentavos: number; envioCentavos: number; descuentoCentavos: number }

// #region pedido
export class Pedido {
  private constructor(
    readonly id: string,
    private _estado: EstadoDelPedido,
    readonly subtotal: Dinero,
    private _envio: Dinero,
    private _descuento: Dinero,
  ) {}

  static nuevo(p: { id: string; restaurante: Restaurante; lineas: Linea[]; minutosDelDia: number }): Pedido {
    if (!p.restaurante.estaAbierto(p.minutosDelDia)) throw new RestauranteCerrado(p.restaurante.nombre);
    const subtotal = p.lineas.reduce((s, l) => s.sumar(l.precio.por(l.cantidad)), Dinero.cero());
    if (subtotal.esMenorQue(p.restaurante.minimo)) throw new NoLlegaAlMinimo(p.restaurante.minimo, subtotal);
    return new Pedido(p.id, 'pendiente', subtotal, Dinero.cero(), Dinero.cero());
  }

  /** De la fila al dominio. Cada rebanada lee la fila a su manera. */
  static desde(d: DatosDelPedido): Pedido {
    return new Pedido(d.id, d.estado, Dinero.centavos(d.subtotalCentavos), Dinero.centavos(d.envioCentavos), Dinero.centavos(d.descuentoCentavos));
  }

  get estado() { return this._estado; }
  get envio() { return this._envio; }
  get descuento() { return this._descuento; }
  get total(): Dinero { return this.subtotal.sumar(this._envio).restar(this._descuento); }

  /** Una sola regla para cancelar y para aplicar un cupón: mientras nadie empezó a prepararlo. */
  sePuedeModificar() { return this._estado === 'pendiente'; }

  cancelar() {
    if (!this.sePuedeModificar()) throw new NoSePuedeCancelar(this.id, this._estado);
    this._estado = 'cancelado';
  }

  fijarEnvio(costo: Dinero) { this._envio = costo; }

  aplicarDescuento(descuento: Dinero) {
    if (!this.sePuedeModificar()) throw new NoSePuedeModificar(this.id, this._estado);
    if (!this._descuento.igualA(Dinero.cero())) throw new PedidoConCupon();
    if (descuento.esMayorQue(this.subtotal)) throw new DescuentoInvalido();
    this._descuento = descuento;
  }
}
// #endregion pedido
