// Los errores del negocio, todos en un lugar. Los de Dinero y Cantidad viven junto a ellos
// (así esos valores no dependen de este archivo) y aquí solo se reexportan.
import type { Dinero } from './dinero';
import { ErrorDeNegocio } from './error-de-negocio';
import type { EstadoDelPedido } from './estado';

export { ErrorDeNegocio } from './error-de-negocio';
export { MontoInvalido } from './dinero';
export { CantidadInvalida } from './cantidad';

// #region errores
export class RestauranteCerrado extends ErrorDeNegocio {
  readonly codigo = 'restaurante_cerrado';
  constructor(restaurante: string) { super(`${restaurante} está cerrado en este momento`); }
}

export class NoLlegaAlMinimo extends ErrorDeNegocio {
  readonly codigo = 'no_llega_al_minimo';
  constructor(readonly minimo: Dinero, readonly total: Dinero) {
    super('El pedido no llega al mínimo del restaurante');   // los montos van como datos: el adaptador les da formato
  }
}

export class NoSePuedeCancelar extends ErrorDeNegocio {
  readonly codigo = 'no_se_puede_cancelar';
  constructor(readonly estado: EstadoDelPedido) { super('Este pedido ya no se puede cancelar'); }
}
// #endregion errores

export class TransicionNoPermitida extends ErrorDeNegocio {
  readonly codigo = 'transicion_no_permitida';
  constructor(readonly desde: EstadoDelPedido, readonly hacia: EstadoDelPedido) { super(`Un pedido ${desde} no puede pasar a ${hacia}`); }
}

export class PedidoVacio extends ErrorDeNegocio {
  readonly codigo = 'pedido_vacio';
  constructor() { super('El pedido no tiene platos'); }
}

export class PlatoNoDisponible extends ErrorDeNegocio {
  readonly codigo = 'plato_no_disponible';
  constructor(readonly platoId: string) { super('Ese plato no está en el menú de este restaurante'); }
}
