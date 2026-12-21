import { Dinero } from './dinero';
import { NoSePuedeCancelar, PedidoVacio, TransicionNoPermitida } from './errores';
import type { EstadoDelPedido } from './estado';
import type { LineaDePedido } from './linea-de-pedido';
import type { Ubicacion } from './ubicacion';

export type { EstadoDelPedido } from './estado';

export interface DatosNuevoPedido { id: string; clienteId: string; restauranteId: string; destino: Ubicacion; lineas: readonly LineaDePedido[] }
export interface DatosPedidoGuardado extends DatosNuevoPedido { estado: EstadoDelPedido }

// #region pedido
const TRANSICIONES: Record<EstadoDelPedido, EstadoDelPedido[]> = {
  pendiente: ['en_cocina', 'cancelado'],
  en_cocina: ['en_camino'],
  en_camino: ['entregado'],
  entregado: [],
  cancelado: [],
};

export class Pedido {
  private constructor(
    readonly id: string,
    readonly clienteId: string,
    readonly restauranteId: string,
    readonly destino: Ubicacion,
    readonly lineas: readonly LineaDePedido[],
    private _estado: EstadoDelPedido,
  ) {}

  static crear(datos: DatosNuevoPedido): Pedido {
    if (datos.lineas.length === 0) throw new PedidoVacio();
    return new Pedido(datos.id, datos.clienteId, datos.restauranteId, datos.destino, [...datos.lineas], 'pendiente');
  }

  static reconstruir(datos: DatosPedidoGuardado): Pedido {
    return new Pedido(datos.id, datos.clienteId, datos.restauranteId, datos.destino, [...datos.lineas], datos.estado);
  }

  get estado() { return this._estado; }
  get total(): Dinero { return this.lineas.reduce((s, l) => s.sumar(l.subtotal), Dinero.cero()); }

  sePuedeCancelar() { return TRANSICIONES[this._estado].includes('cancelado'); }

  /** Todavía se espera la comida: ni entregado ni cancelado. */
  enCurso() { return TRANSICIONES[this._estado].length > 0; }

  cancelar() {
    if (!this.sePuedeCancelar()) throw new NoSePuedeCancelar(this.id, this._estado);
    this._estado = 'cancelado';
  }

  pasarACocina() { this.avanzarA('en_cocina'); }
  despachar() { this.avanzarA('en_camino'); }
  entregar() { this.avanzarA('entregado'); }

  private avanzarA(nuevo: EstadoDelPedido) {
    if (!TRANSICIONES[this._estado].includes(nuevo)) throw new TransicionNoPermitida(this._estado, nuevo);
    this._estado = nuevo;
  }
}
// #endregion pedido
