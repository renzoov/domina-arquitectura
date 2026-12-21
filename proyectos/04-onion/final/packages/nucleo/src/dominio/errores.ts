// Los errores del núcleo, todos en un lugar. Ninguno habla de HTTP ni de la base. Los de Dinero y Cantidad viven junto a ellos
// (así esos valores no dependen de este archivo) y aquí solo se reexportan.
import type { Dinero } from './modelo/dinero';
import { ErrorDeNegocio } from './error-de-negocio';
import type { EstadoDelPedido } from './modelo/estado';

export { ErrorDeNegocio } from './error-de-negocio';
export { MontoInvalido } from './modelo/dinero';
export { CantidadInvalida } from './modelo/cantidad';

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

// #region errores-de-cupon
export type MotivoDelCupon = 'no_existe' | 'vencido' | 'no_llega_al_minimo' | 'ya_usado';

const MENSAJES_DEL_CUPON: Record<MotivoDelCupon, string> = {
  no_existe: 'Ese cupón no existe',
  vencido: 'El cupón venció',
  no_llega_al_minimo: 'Tu pedido no llega al mínimo del cupón',
  ya_usado: 'Ya usaste este cupón',
};

export class CuponRechazado extends ErrorDeNegocio {
  readonly codigo = 'cupon_rechazado';
  constructor(readonly motivo: MotivoDelCupon) { super(MENSAJES_DEL_CUPON[motivo]); }
}
// #endregion errores-de-cupon

/** El cupón está mal armado: lo creó o lo cambió alguien del equipo, no es culpa del cliente. */
export class CuponInvalido extends ErrorDeNegocio {
  readonly codigo = 'cupon_invalido';
}

export class DescuentoInvalido extends ErrorDeNegocio {
  readonly codigo = 'descuento_invalido';
  constructor() { super('El descuento no puede superar el subtotal del pedido'); }
}

export class UbicacionInvalida extends ErrorDeNegocio {
  readonly codigo = 'ubicacion_invalida';
  constructor(latitud: number, longitud: number) { super(`(${latitud}, ${longitud}) no es un punto del mapa`); }
}

/** Sin distancia no hay precio de envío. Nunca se inventa un cero. */
export class DistanciaNoDisponible extends ErrorDeNegocio {
  readonly codigo = 'distancia_no_disponible';
  constructor() { super('No pudimos calcular el envío. Inténtalo de nuevo en un momento'); }
}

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
