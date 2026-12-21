import type { Dinero } from './dinero';
import type { EstadoDelPedido } from './estado';
import type { LineaDePedido } from './linea-de-pedido';
import { porEscribir } from './por-escribir';

export type { EstadoDelPedido } from './estado';

export interface DatosNuevoPedido { id: string; clienteId: string; restauranteId: string; lineas: readonly LineaDePedido[] }
export interface DatosPedidoGuardado extends DatosNuevoPedido { estado: EstadoDelPedido }

// Lección «La entidad Pedido y sus invariantes». Los errores con nombre ya están en ./errores.
//
// Qué estado puede pasar a cuál:
//   pendiente → en_cocina o cancelado
//   en_cocina → en_camino
//   en_camino → entregado
//   entregado y cancelado: ninguno
export class Pedido {
  private constructor(
    readonly id: string,
    readonly clienteId: string,
    readonly restauranteId: string,
    readonly lineas: readonly LineaDePedido[],
    private _estado: EstadoDelPedido,
  ) {}

  /** Un pedido nuevo nace pendiente. Sin líneas: PedidoVacio. */
  static crear(datos: DatosNuevoPedido): Pedido {
    return porEscribir('Pedido.crear');
  }

  /** Para el repositorio: rearma un pedido guardado, sin volver a validar ni cambiar el estado. */
  static reconstruir(datos: DatosPedidoGuardado): Pedido {
    return new Pedido(datos.id, datos.clienteId, datos.restauranteId, [...datos.lineas], datos.estado);
  }

  get estado() { return this._estado; }

  /** La suma de los subtotales de las líneas. */
  get total(): Dinero { return porEscribir('Pedido.total'); }

  sePuedeCancelar(): boolean { return porEscribir('Pedido.sePuedeCancelar'); }

  /** NoSePuedeCancelar si ya no está pendiente. */
  cancelar(): void { porEscribir('Pedido.cancelar'); }

  /** TransicionNoPermitida si el paso no está en la tabla de arriba. */
  pasarACocina(): void { porEscribir('Pedido.pasarACocina'); }
  despachar(): void { porEscribir('Pedido.despachar'); }
  entregar(): void { porEscribir('Pedido.entregar'); }
}
