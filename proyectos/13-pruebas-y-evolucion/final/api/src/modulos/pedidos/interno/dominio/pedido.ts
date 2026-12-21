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
  km: number;
  ahora: Date;
}

export interface DatosDePedido {
  id: PedidoId; clienteId: ClienteId; restaurante: RestauranteDelPedido; lineas: Linea[]; direccion: Direccion;
  envio: Dinero; descuento: Dinero; cupon: CodigoDeCupon | null; pagado: Dinero; estado: EstadoDelPedido; version: number;
}

export class Pedido extends RaizDeAgregado<EventoDePedido> {
  private constructor(
    readonly id: PedidoId,
    readonly clienteId: ClienteId,
    readonly restaurante: RestauranteDelPedido,
    private readonly lineas: readonly Linea[],
    readonly direccion: Direccion,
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
    const p = new Pedido(PedidoId.nuevo(), d.clienteId, restaurante, lineas, d.direccion, Dinero.cero(), Dinero.cero(), null, Dinero.cero(), 'pendiente', 0);
    if (!llegaAlMinimo(p.subtotal, minimo)) throw new NoLlegaAlMinimo(minimo, p.subtotal);
    p._envio = new CalculadoraDeEnvio().costo(p.subtotal, tarifaPorKm, d.km);
    p.registrar({ tipo: 'PedidoRealizado', pedidoId: p.id, ocurrioEn: d.ahora });
    return p;
  }

  static reconstruir(d: DatosDePedido): Pedido {
    return new Pedido(d.id, d.clienteId, d.restaurante, d.lineas, d.direccion, d.envio, d.descuento, d.cupon, d.pagado, d.estado, d.version);
  }

  get estado() { return this._estado; }
  get envio() { return this._envio; }
  get descuento() { return this._descuento; }
  get cupon() { return this._cupon; }
  get pagado() { return this._pagado; }
  get subtotal(): Dinero { return this.lineas.reduce((s, l) => s.mas(l.subtotal), Dinero.cero()); }
  /** Lo que cuestan los platos con las promociones, sin el envío. */
  get conPromociones(): Dinero { return this.subtotal.menos(this._descuento); }
  get total(): Dinero { return this.subtotal.mas(this._envio).menos(this._descuento); }
  get resumenDeLineas(): readonly { platoId: PlatoId; nombre: string; precio: Dinero; cantidad: number }[] {
    return this.lineas.map((l) => ({ platoId: l.platoId, nombre: l.nombre, precio: l.precio, cantidad: l.cantidad.valor }));
  }

  /** Lo que descuentan las promociones del restaurante. Va antes que el cupón. */
  aplicarPromociones(descuento: Dinero) {
    if (this._estado !== 'pendiente' || this._cupon || !this._pagado.esCero()) throw new NoSePuedeModificar();
    if (this.subtotal.esMenorQue(descuento)) throw new DescuentoInvalido();
    this._descuento = descuento;
  }

  /** Un cupón entra al realizar el pedido, antes de cobrar nada. */
  aplicarCupon(codigo: CodigoDeCupon, descuento: Dinero) {
    if (this._estado !== 'pendiente' || !this._pagado.esCero()) throw new NoSePuedeModificar();
    if (this._cupon) throw new PedidoConCupon();
    if (this.conPromociones.esMenorQue(descuento)) throw new DescuentoInvalido();
    this._descuento = this._descuento.mas(descuento);
    this._cupon = codigo;
  }

  aceptar(ahora: Date) {
    this.transicion(['pendiente'], 'aceptado');
    this.registrar({ tipo: 'PedidoAceptado', pedidoId: this.id, ocurrioEn: ahora });
  }

  rechazar(motivo: MotivoDeRechazo, ahora: Date) {
    this.transicion(['pendiente'], 'rechazado');
    this.registrar({ tipo: 'PedidoRechazado', pedidoId: this.id, motivo, reembolsar: this._pagado, ocurrioEn: ahora });
  }

  entrarACocina() { this.transicion(['aceptado'], 'en_cocina'); }
  marcarEntregado() { this.transicion(['en_cocina'], 'entregado'); }

  cancelar(motivo: string, ahora: Date) {
    if (this._estado === 'en_cocina') throw new NoSePuedeCancelar('comanda_en_preparacion');
    if (!this.sigueEnPie()) throw new NoSePuedeCancelar('ya_terminado');
    this.transicion(['pendiente', 'aceptado'], 'cancelado');
    this.registrar({ tipo: 'PedidoCancelado', pedidoId: this.id, motivo, reembolsar: this._pagado, ocurrioEn: ahora });
  }

  // #region pagos
  asegurarQueSePuedePagar() {
    if (!this._pagado.esCero()) throw new NoSePuedePagar('Este pedido ya está pagado');
    if (!this.sigueEnPie()) throw new NoSePuedePagar('Este pedido ya terminó');
  }

  /** Pagos avisa que cobró. Si mientras tanto el pedido se canceló o se rechazó, ese dinero hay que devolverlo. */
  registrarPago(monto: Dinero, ahora: Date) {
    if (!this._pagado.esCero()) return;      // el aviso llegó dos veces
    this._pagado = monto;
    if (this._estado === 'cancelado' || this._estado === 'rechazado') this.registrar({ tipo: 'PagoTardio', pedidoId: this.id, reembolsar: monto, ocurrioEn: ahora });
  }
  // #endregion pagos

  private sigueEnPie() { return this._estado === 'pendiente' || this._estado === 'aceptado'; }
  private transicion(desde: EstadoDelPedido[], hacia: EstadoDelPedido) {
    if (!desde.includes(this._estado)) throw new TransicionInvalida(this._estado, hacia);
    this._estado = hacia;
  }
}
