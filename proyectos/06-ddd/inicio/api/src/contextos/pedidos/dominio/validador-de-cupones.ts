import type { Dinero } from '@pedidos/compartido';
import type { RestauranteId } from '../../../compartido/dominio/ids';
import { porEscribir } from '../../../compartido/dominio/por-escribir';
import type { Cupon } from './cupon';
import type { MotivoDelCupon } from './errores';
export type ResultadoDelCupon = { aplica: true; descuento: Dinero } | { aplica: false; motivo: MotivoDelCupon };

export class ValidadorDeCupones {
  /** ¿Este cupón sirve aquí? Si no, dice por qué: un cupón vencido no es un error del programa. */
  validar(_c: Cupon, _ctx: { subtotal: Dinero; restauranteId: RestauranteId; usosDelCliente: number; ahora: Date }): ResultadoDelCupon {
    return porEscribir('ValidadorDeCupones.validar');
  }
}
