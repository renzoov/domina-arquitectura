import type { Dinero } from '@pedidos/compartido';
import { ErrorDeDominio, NoEncontrado, NoPermitidoAhora } from '../../../../compartido/dominio/error-de-dominio';
import type { EstadoDelPedido } from './estado';
// Los errores también hablan el idioma del negocio.
export class NoSePuedeCancelar extends NoPermitidoAhora {
  readonly codigo = 'no_se_puede_cancelar';
  constructor(readonly motivo: 'comanda_en_preparacion' | 'ya_terminado') {
    super(motivo === 'comanda_en_preparacion' ? 'La cocina ya empezó tu pedido. Escribe a soporte y lo vemos' : 'Este pedido ya terminó');
  }
}
export class RestauranteCerrado extends NoPermitidoAhora {
  readonly codigo = 'restaurante_cerrado';
  constructor(restaurante: string) { super(`${restaurante} está cerrado en este momento`); }
}
export class NoLlegaAlMinimo extends ErrorDeDominio {
  readonly codigo = 'no_llega_al_minimo';
  constructor(readonly minimo: Dinero, readonly subtotal: Dinero) { super(`Te faltan ${minimo.menos(subtotal)} para el mínimo del restaurante`); }
}
export class TransicionInvalida extends NoPermitidoAhora {
  readonly codigo = 'transicion_invalida';
  constructor(desde: EstadoDelPedido, hacia: EstadoDelPedido) { super(`Un pedido ${desde.replace('_', ' ')} no puede pasar a ${hacia.replace('_', ' ')}`); }
}
export class NoSePuedeModificar extends NoPermitidoAhora {
  readonly codigo = 'no_se_puede_modificar';
  constructor() { super('Este pedido ya no se puede cambiar'); }
}
export class NoSePuedePagar extends NoPermitidoAhora {
  readonly codigo = 'no_se_puede_pagar';
}
/** La app mostró un precio y el menú ya tiene otro: el cliente decide si sigue. */
export class PrecioCambiado extends NoPermitidoAhora {
  readonly codigo = 'precio_cambiado';
  constructor(ahora: Dinero) { super(`Los precios cambiaron: ahora tu pedido suma ${ahora}. Revísalo antes de confirmar`); }
}
/** Ya hay un pedido con esa clave: la app está preguntando otra vez por lo mismo. */
export class IntencionRepetida extends NoPermitidoAhora {
  readonly codigo = 'intencion_repetida';
  constructor() { super('Ese pedido ya se hizo'); }
}
export class ClaveConOtroPedido extends ErrorDeDominio {
  readonly codigo = 'clave_con_otro_pedido';
  constructor() { super('Esa clave ya se usó para un pedido diferente'); }
}
export class PedidoNoEncontrado extends NoEncontrado {
  readonly codigo = 'pedido_no_encontrado';
  constructor() { super('No encontramos ese pedido'); }
}
export class RestauranteNoEncontrado extends NoEncontrado {
  readonly codigo = 'restaurante_no_encontrado';
  constructor() { super('Ese restaurante no existe'); }
}
export class PlatoNoDisponible extends ErrorDeDominio {
  readonly codigo = 'plato_no_disponible';
  constructor(nombre: string) { super(`${nombre} no está disponible`); }
}
export class PlatoDeOtroRestaurante extends ErrorDeDominio {
  readonly codigo = 'plato_de_otro_restaurante';
  constructor(nombre: string) { super(`${nombre} es de otro restaurante`); }
}
export class PedidoSinLineas extends ErrorDeDominio {
  readonly codigo = 'pedido_sin_lineas';
  constructor() { super('Un pedido necesita al menos un plato'); }
}
export class CantidadInvalida extends ErrorDeDominio {
  readonly codigo = 'cantidad_invalida';
  constructor() { super('Se piden de 1 a 20 unidades de cada plato'); }
}
export class DireccionInvalida extends ErrorDeDominio {
  readonly codigo = 'direccion_invalida';
  constructor() { super('La dirección necesita una calle y un punto en el mapa'); }
}
export class DescuentoInvalido extends ErrorDeDominio {
  readonly codigo = 'descuento_invalido';
  constructor() { super('El descuento no puede superar el subtotal'); }
}
export class PedidoConCupon extends ErrorDeDominio {
  readonly codigo = 'pedido_con_cupon';
  constructor() { super('Este pedido ya tiene un cupón'); }
}
export type MotivoDelCupon = 'no_existe' | 'vencido' | 'no_llega_al_minimo' | 'ya_usado' | 'restaurante_no_incluido';
const MOTIVOS: Record<MotivoDelCupon, string> = {
  no_existe: 'Ese cupón no existe',
  vencido: 'El cupón venció',
  no_llega_al_minimo: 'Tu pedido no llega al mínimo del cupón',
  ya_usado: 'Ya usaste este cupón',
  restaurante_no_incluido: 'El cupón no vale en este restaurante',
};
export class CuponRechazado extends ErrorDeDominio {
  readonly codigo = 'cupon_rechazado';
  constructor(readonly motivo: MotivoDelCupon) { super(MOTIVOS[motivo]); }
}
