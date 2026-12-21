import { Dinero, llegaAlMinimo } from '@pedidos/compartido';
import { PedidoId, type ClienteId, type PlatoId, type RestauranteId } from '../../../compartido/dominio/ids';
import { RaizDeAgregado } from '../../../compartido/dominio/raiz-de-agregado';
import { CalculadoraDeEnvio } from './calculadora-de-envio';
import type { Cantidad } from './cantidad';
import type { CodigoDeCupon } from './cupon';
import type { Direccion } from './direccion';
import {
  DescuentoInvalido, NoLlegaAlMinimo, NoSePuedeCancelar, NoSePuedeModificar, PedidoConCupon, PedidoSinLineas, PlatoDeOtroRestaurante, PlatoNoDisponible,
  RestauranteCerrado, TransicionInvalida,
} from './errores';
import type { EstadoDelPedido, MotivoDeRechazo } from './estado';
import type { EventoDePedido } from './eventos';
import type { Horario, MomentoLocal } from './horario';
import { Linea } from './linea';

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
  // #region forma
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
  // #endregion forma

  // #region fabricas
  static realizar(d: DatosParaRealizar): Pedido {
    if (!d.restaurante.horario.abiertoA(d.momento)) throw new RestauranteCerrado(d.restaurante.nombre);
    const lineas = d.platos.map(({ plato, cantidad }) => {
      if (plato.restauranteId !== d.restaurante.id) throw new PlatoDeOtroRestaurante(plato.nombre);
      if (plato.agotado) throw new PlatoNoDisponible(plato.nombre);
      return new Linea(plato.platoId, plato.nombre, plato.precio, cantidad);
    });
    const p = new Pedido(PedidoId.nuevo(), d.clienteId, d.restaurante.id, lineas, d.direccion, Dinero.cero(), Dinero.cero(), null, Dinero.cero(), 'pendiente', 0);
    if (!llegaAlMinimo(p.subtotal, d.restaurante.minimo)) throw new NoLlegaAlMinimo(d.restaurante.minimo, p.subtotal);
    p._envio = new CalculadoraDeEnvio().costo(p.subtotal, d.restaurante.tarifaPorKm, d.km);
    p.registrar({ tipo: 'PedidoRealizado', pedidoId: p.id, restauranteId: p.restauranteId, total: p.total, ocurrioEn: d.ahora });
    return p;
  }

  static reconstruir(d: DatosDePedido): Pedido {   // desde la base: sin las reglas de creación ni eventos
    return new Pedido(d.id, d.clienteId, d.restauranteId, d.lineas, d.direccion, d.envio, d.descuento, d.cupon, d.pagado, d.estado, d.version);
  }
  // #endregion fabricas

  // #region lectura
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
  // #endregion lectura

  // #region ciclo-de-vida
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
  // #endregion ciclo-de-vida

  // #region cancelar
  cancelar(motivo: string, ahora: Date) {
    if (this._estado === 'en_cocina') throw new NoSePuedeCancelar('comanda_en_preparacion');
    if (this._estado !== 'pendiente' && this._estado !== 'aceptado') throw new NoSePuedeCancelar('ya_terminado');
    const avisarRestaurante = this._estado === 'aceptado';
    this.transicion(['pendiente', 'aceptado'], 'cancelado');
    this.registrar({ tipo: 'PedidoCancelado', pedidoId: this.id, restauranteId: this.restauranteId, motivo, reembolsar: this._pagado, avisarRestaurante, ocurrioEn: ahora });
  }
  // #endregion cancelar

  // #region registrar-pago
  /** Pagos avisa que cobró. Si mientras tanto el pedido se canceló, ese dinero hay que devolverlo. */
  registrarPago(monto: Dinero, ahora: Date) {
    if (!this._pagado.esCero()) return;      // el aviso llegó dos veces
    this._pagado = monto;
    if (this._estado === 'cancelado') this.registrar({ tipo: 'PagoTardio', pedidoId: this.id, reembolsar: monto, ocurrioEn: ahora });
  }
  // #endregion registrar-pago

  // #region cupon
  aplicarCupon(codigo: CodigoDeCupon, descuento: Dinero, ahora: Date) {
    if (this._estado !== 'pendiente') throw new NoSePuedeModificar();
    if (this._cupon) throw new PedidoConCupon();
    if (this.subtotal.esMenorQue(descuento)) throw new DescuentoInvalido();
    this._descuento = descuento;
    this._cupon = codigo;
    this.registrar({ tipo: 'CuponAplicado', pedidoId: this.id, codigo, clienteId: this.clienteId, ocurrioEn: ahora });
  }

  /** El mismo cupón entró a la vez en otro pedido. Si el restaurante ya aceptó, el precio se respeta. */
  quitarCupon() {
    if (this._estado !== 'pendiente') return;
    this._descuento = Dinero.cero();
    this._cupon = null;
  }
  // #endregion cupon
}
