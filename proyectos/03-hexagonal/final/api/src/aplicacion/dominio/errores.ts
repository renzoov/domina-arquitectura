// Los errores de la aplicación, todos en un lugar. Ninguno habla de HTTP ni de la base. Los de Dinero y Cantidad viven junto a ellos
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
  constructor(readonly pedidoId: string, readonly estado: EstadoDelPedido) { super('Este pedido ya no se puede cancelar'); }
}
// #endregion errores

/** No existe o es de otro cliente: la respuesta es la misma, para no confirmar que ese pedido existe. */
export class PedidoNoEncontrado extends ErrorDeNegocio {
  readonly codigo = 'pedido_no_encontrado';
  constructor(readonly pedidoId: string) { super('No existe ese pedido'); }
}

export class RestauranteNoEncontrado extends ErrorDeNegocio {
  readonly codigo = 'restaurante_no_encontrado';
  constructor(readonly restauranteId: string) { super('No existe ese restaurante'); }
}

// #region errores-de-pago
export type MotivoDeRechazo = 'rechazado' | 'fondos_insuficientes';

export class PagoRechazado extends ErrorDeNegocio {
  readonly codigo = 'pago_rechazado';
  constructor(readonly motivo: MotivoDeRechazo) {
    super(motivo === 'fondos_insuficientes' ? 'La tarjeta no tiene fondos suficientes' : 'El pago fue rechazado');
  }
}

/** Se agotó el tiempo: no sabemos si se cobró. No es un rechazo, y no hay que decirle al cliente que pague otra vez. */
export class PasarelaNoDisponible extends ErrorDeNegocio {
  readonly codigo = 'pago_sin_confirmar';
  constructor() { super('No pudimos confirmar el pago. Espera unos minutos antes de volver a intentarlo'); }
}
// #endregion errores-de-pago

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
