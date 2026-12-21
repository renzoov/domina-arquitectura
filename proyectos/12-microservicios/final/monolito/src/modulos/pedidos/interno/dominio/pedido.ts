import { Dinero, llegaAlMinimo } from '@pedidos/compartido';
import { PedidoId, type ClienteId, type PlatoId, type RestauranteId } from '../../../../compartido/dominio/ids';
import { RaizDeAgregado } from '../../../../compartido/dominio/raiz-de-agregado';
import { CalculadoraDeEnvio } from './calculadora-de-envio';
import type { Cantidad } from './cantidad';
import type { CodigoDeCupon } from './cupon';
import type { Direccion } from './direccion';
import {
  DescuentoInvalido, NoLlegaAlMinimo, NoSePuedeCancelar, NoSePuedeModificar, NoSePuedePagar, PedidoConCupon, PedidoSinLineas, PlatoDeOtroRestaurante,
  PlatoNoDisponible, RestauranteCerrado, TransicionInvalida,
} from './errores';
import type { EstadoDelPedido, MotivoDeRechazo } from './estado';
import type { EventoDePedido } from './eventos';
import { Linea } from './linea';

/** El plato, tal como está en el menú en este momento. */
export interface PlatoOfrecido { platoId: PlatoId; restauranteId: RestauranteId; nombre: string; precio: Dinero; disponible: boolean }
/** Lo que se copia del restaurante al pedir: el pedido no vuelve a preguntarle a Menú. */
export interface RestauranteDelPedido { id: RestauranteId; nombre: string; ubicacion: { latitud: number; longitud: number } }

export interface DatosParaRealizar {
  clienteId: ClienteId;
  restaurante: RestauranteDelPedido & { abierto: boolean; minimo: Dinero; tarifaPorKm: Dinero };
  platos: { plato: PlatoOfrecido; cantidad: Cantidad }[];
  direccion: Direccion;
  notas: string | null;
  km: number;
  ahora: Date;
}

export interface DatosDePedido {
  id: PedidoId; clienteId: ClienteId; restaurante: RestauranteDelPedido; lineas: Linea[]; direccion: Direccion; notas: string | null;
  envio: Dinero; descuento: Dinero; cupon: CodigoDeCupon | null; pagado: Dinero; estado: EstadoDelPedido; version: number;
}

export class Pedido extends RaizDeAgregado<EventoDePedido> {
  private constructor(
    readonly id: PedidoId,
    readonly clienteId: ClienteId,
    readonly restaurante: RestauranteDelPedido,
    private readonly lineas: readonly Linea[],
    readonly direccion: Direccion,
    readonly notas: string | null,
    private _envio: Dinero,
    private _descuento: Dinero,
    private _cupon: CodigoDeCupon | null,
    private _pagado: Dinero,
    private _estado: EstadoDelPedido,
    readonly version: number,
  ) {
    super();
    if (lineas.length === 0) throw new PedidoSinLineas();
  }

  static realizar(d: DatosParaRealizar): Pedido {
    const { abierto, minimo, tarifaPorKm, ...restaurante } = d.restaurante;
    if (!abierto) throw new RestauranteCerrado(restaurante.nombre);
    const lineas = d.platos.map(({ plato, cantidad }) => {
      if (plato.restauranteId !== restaurante.id) throw new PlatoDeOtroRestaurante(plato.nombre);
      if (!plato.disponible) throw new PlatoNoDisponible(plato.nombre);
      return new Linea(plato.platoId, plato.nombre, plato.precio, cantidad);
    });
    const p = new Pedido(PedidoId.nuevo(), d.clienteId, restaurante, lineas, d.direccion, d.notas, Dinero.cero(), Dinero.cero(), null, Dinero.cero(), 'pendiente', 0);
    if (!llegaAlMinimo(p.subtotal, minimo)) throw new NoLlegaAlMinimo(minimo, p.subtotal);
    p._envio = new CalculadoraDeEnvio().costo(p.subtotal, tarifaPorKm, d.km);
    p.registrar({ tipo: 'PedidoRealizado', pedidoId: p.id, ocurrioEn: d.ahora });
    return p;
  }

  static reconstruir(d: DatosDePedido): Pedido {
    return new Pedido(d.id, d.clienteId, d.restaurante, d.lineas, d.direccion, d.notas, d.envio, d.descuento, d.cupon, d.pagado, d.estado, d.version);
  }

  get estado() { return this._estado; }
  get envio() { return this._envio; }
  get descuento() { return this._descuento; }
  get cupon() { return this._cupon; }
  get pagado() { return this._pagado; }
  get subtotal(): Dinero { return this.lineas.reduce((s, l) => s.mas(l.subtotal), Dinero.cero()); }
  get total(): Dinero { return this.subtotal.mas(this._envio).menos(this._descuento); }
  get resumenDeLineas(): readonly { platoId: PlatoId; nombre: string; precio: Dinero; cantidad: number }[] {
    return this.lineas.map((l) => ({ platoId: l.platoId, nombre: l.nombre, precio: l.precio, cantidad: l.cantidad.valor }));
  }

  /** Un cupón entra al realizar el pedido, antes de cobrar nada. */
  aplicarCupon(codigo: CodigoDeCupon, descuento: Dinero) {
    if (this._estado !== 'pendiente' || !this._pagado.esCero()) throw new NoSePuedeModificar();
    if (this._cupon) throw new PedidoConCupon();
    if (this.subtotal.esMenorQue(descuento)) throw new DescuentoInvalido();
    this._descuento = descuento;
    this._cupon = codigo;
  }

  /** El restaurante dice en cuánto estará. La hora estimada se decide aquí, no en la pantalla que la muestra. */
  aceptar(minutos: number, ahora: Date) {
    this.transicion(['pendiente'], 'aceptado');
    this.registrar({ tipo: 'PedidoAceptado', pedidoId: this.id, estimadoPara: new Date(ahora.getTime() + minutos * 60_000), ocurrioEn: ahora });
  }

  rechazar(motivo: MotivoDeRechazo, ahora: Date) {
    this.transicion(['pendiente'], 'rechazado');
    this.registrar({ tipo: 'PedidoRechazado', pedidoId: this.id, motivo, reembolsar: this._pagado, ocurrioEn: ahora });
  }

  /** Si ya se está cancelando, espera la respuesta de la cocina; y si ya está adentro, el aviso se repitió. */
  entrarACocina() { if (this._estado === 'aceptado') this._estado = 'en_cocina'; }
  /** Puede llegar antes que el aviso de que entró a la cocina. */
  marcarEntregado() { if (this._estado === 'aceptado' || this._estado === 'cancelando' || this._estado === 'en_cocina') this._estado = 'entregado'; }

  // #region cancelar
  /** Sin pagar, se cancela en el momento. Pagado, hay que deshacer cosas en otros módulos: se pide, y se espera la respuesta. */
  cancelar(motivo: string, ahora: Date) {
    if (this._estado === 'en_cocina') throw new NoSePuedeCancelar('comanda_en_preparacion');
    if (!this.sigueEnPie()) throw new NoSePuedeCancelar('ya_terminado');
    if (!this._pagado.esCero()) {
      this._estado = 'cancelando';
      this.registrar({ tipo: 'CancelacionPedida', pedidoId: this.id, motivo, ocurrioEn: ahora });
      return;
    }
    this._estado = 'cancelado';
    this.registrar({ tipo: 'PedidoCancelado', pedidoId: this.id, motivo, reembolsar: this._pagado, ocurrioEn: ahora });
  }

  /** La comanda se anuló. */
  confirmarCancelacion(ahora: Date) {
    if (this._estado !== 'cancelando') return;
    this._estado = 'cancelado';
    this.registrar({ tipo: 'PedidoCancelado', pedidoId: this.id, motivo: 'el cliente se arrepintió', reembolsar: this._pagado, ocurrioEn: ahora });
  }

  /** La cocina ya había empezado: es el punto de no retorno. */
  seguirAdelante(ahora: Date) {
    if (this._estado !== 'cancelando') return;
    this._estado = 'en_cocina';
    this.registrar({ tipo: 'CancelacionRechazada', pedidoId: this.id, ocurrioEn: ahora });
  }
  // #endregion cancelar

  // #region pagos
  asegurarQueSePuedePagar() {
    if (!this._pagado.esCero()) throw new NoSePuedePagar('Este pedido ya está pagado');
    if (!this.sigueEnPie()) throw new NoSePuedePagar('Este pedido ya terminó');
  }

  /** Pagos avisa que cobró. Si el pedido ya no sigue en pie, igual se anota: de devolver ese dinero se ocupa la saga. */
  registrarPago(monto: Dinero) { if (this._pagado.esCero()) this._pagado = monto; }
  // #endregion pagos

  private sigueEnPie() { return this._estado === 'pendiente' || this._estado === 'aceptado'; }
  private transicion(desde: EstadoDelPedido[], hacia: EstadoDelPedido) {
    if (!desde.includes(this._estado)) throw new TransicionInvalida(this._estado, hacia);
    this._estado = hacia;
  }
}
