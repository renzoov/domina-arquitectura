import { Dinero } from '@pedidos/compartido';
import type { ClienteId, PedidoId, PlatoId, RestauranteId } from '../../../compartido/dominio/ids';
import { porEscribir } from '../../../compartido/dominio/por-escribir';
import { RaizDeAgregado } from '../../../compartido/dominio/raiz-de-agregado';
import type { Cantidad } from './cantidad';
import type { CodigoDeCupon } from './cupon';
import type { Direccion } from './direccion';
import { PedidoSinLineas, TransicionInvalida } from './errores';
import type { EstadoDelPedido, MotivoDeRechazo } from './estado';
import type { EventoDePedido } from './eventos';
import type { Horario, MomentoLocal } from './horario';
import type { Linea } from './linea';

/** El plato, tal como está en el menú en este momento. */
export interface PlatoOfrecido { platoId: PlatoId; restauranteId: RestauranteId; nombre: string; precio: Dinero; agotado: boolean }

export interface DatosParaRealizar {
  clienteId: ClienteId;
  restaurante: { id: RestauranteId; nombre: string; horario: Horario; minimo: Dinero; tarifaPorKm: Dinero };
  platos: { plato: PlatoOfrecido; cantidad: Cantidad }[];
  direccion: Direccion;
  km: number;
  /** El mismo instante, dicho de dos maneras: el que se guarda y el que marca el reloj del restaurante. */
  ahora: Date;
  momento: MomentoLocal;
}

export interface DatosDePedido {
  id: PedidoId; clienteId: ClienteId; restauranteId: RestauranteId; lineas: Linea[]; direccion: Direccion;
  envio: Dinero; descuento: Dinero; cupon: CodigoDeCupon | null; pagado: Dinero; estado: EstadoDelPedido; version: number;
}

export class Pedido extends RaizDeAgregado<EventoDePedido> {
  private constructor(
    readonly id: PedidoId,
    readonly clienteId: ClienteId,            // por id
    readonly restauranteId: RestauranteId,    // por id
    private readonly lineas: readonly Linea[], // adentro
    readonly direccion: Direccion,            // valor
    private _envio: Dinero,                   // valor
    private _descuento: Dinero,               // valor
    private _cupon: CodigoDeCupon | null,
    private _pagado: Dinero,
    private _estado: EstadoDelPedido,
    readonly version: number,                 // para la concurrencia
  ) {
    super();
    if (lineas.length === 0) throw new PedidoSinLineas();
  }
  /** Falta: el restaurante tiene que estar abierto; los platos, ser suyos y no estar agotados; el subtotal, llegar al mínimo.
   *  Después se calcula el envío y se registra PedidoRealizado. Un pedido nuevo empieza en la versión 0. */
  static realizar(_d: DatosParaRealizar): Pedido {
    return porEscribir('Pedido.realizar');
  }

  static reconstruir(d: DatosDePedido): Pedido {   // desde la base: sin las reglas de creación ni eventos
    return new Pedido(d.id, d.clienteId, d.restauranteId, d.lineas, d.direccion, d.envio, d.descuento, d.cupon, d.pagado, d.estado, d.version);
  }
  get estado() { return this._estado; }
  get envio() { return this._envio; }
  get descuento() { return this._descuento; }
  get cupon() { return this._cupon; }
  get pagado() { return this._pagado; }
  get subtotal(): Dinero { return this.lineas.reduce((s, l) => s.mas(l.subtotal), Dinero.cero()); }
  /** Se calcula, no se guarda aparte: no puede no cuadrar. */
  get total(): Dinero { return this.subtotal.mas(this._envio).menos(this._descuento); }
  /** Las líneas se leen, pero no se cambian desde afuera. */
  get resumenDeLineas(): readonly { platoId: PlatoId; nombre: string; precio: Dinero; cantidad: number }[] {
    return this.lineas.map((l) => ({ platoId: l.platoId, nombre: l.nombre, precio: l.precio, cantidad: l.cantidad.valor }));
  }
  aceptar(ahora: Date) {
    this.transicion(['pendiente'], 'aceptado');
    const platos = this.resumenDeLineas.map(({ platoId, nombre, cantidad }) => ({ platoId, nombre, cantidad }));
    this.registrar({ tipo: 'PedidoAceptado', pedidoId: this.id, restauranteId: this.restauranteId, clienteId: this.clienteId, total: this.total, platos, ocurrioEn: ahora });
  }

  rechazar(motivo: MotivoDeRechazo, ahora: Date) {
    this.transicion(['pendiente'], 'rechazado');
    this.registrar({ tipo: 'PedidoRechazado', pedidoId: this.id, clienteId: this.clienteId, motivo, ocurrioEn: ahora });
  }

  entrarACocina() { this.transicion(['aceptado'], 'en_cocina'); }
  marcarEntregado() { this.transicion(['en_cocina'], 'entregado'); }

  private transicion(desde: EstadoDelPedido[], hacia: EstadoDelPedido) {
    if (!desde.includes(this._estado)) throw new TransicionInvalida(this._estado, hacia);
    this._estado = hacia;
  }
  /** Falta: la tabla de la lección «Cancelar según el estado del pedido». Registra PedidoCancelado. */
  cancelar(_motivo: string, _ahora: Date) {
    porEscribir('Pedido.cancelar');
  }
  /** Pagos avisa que cobró. Si mientras tanto el pedido se canceló, ese dinero hay que devolverlo. */
  registrarPago(_monto: Dinero, _ahora: Date) {
    porEscribir('Pedido.registrarPago');
  }
  /** Falta: solo mientras está pendiente, un cupón por pedido, y nunca más que el subtotal. Registra CuponAplicado. */
  aplicarCupon(_codigo: CodigoDeCupon, _descuento: Dinero, _ahora: Date) {
    porEscribir('Pedido.aplicarCupon');
  }

  /** El mismo cupón entró a la vez en otro pedido. Si el restaurante ya aceptó, el precio se respeta. */
  quitarCupon() {
    if (this._estado !== 'pendiente') return;
    this._descuento = Dinero.cero();
    this._cupon = null;
  }
}
