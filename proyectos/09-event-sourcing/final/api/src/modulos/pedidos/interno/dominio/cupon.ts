import type { Dinero } from '@pedidos/compartido';
import type { RestauranteId } from '../../../../compartido/dominio/ids';

export type CodigoDeCupon = string;
type Descuento = { fijo: Dinero } | { porcentaje: number };

export class Cupon {
  constructor(
    readonly codigo: CodigoDeCupon,
    private readonly descuento: Descuento,
    readonly minimo: Dinero,
    /** El primer instante en que ya no sirve. */
    readonly valeHasta: Date,
    /** null: vale en todos. */
    readonly restaurantes: RestauranteId[] | null,
  ) {}

  descuentoPara(subtotal: Dinero): Dinero {
    if ('porcentaje' in this.descuento) return subtotal.por(this.descuento.porcentaje / 100);
    return subtotal.esMenorQue(this.descuento.fijo) ? subtotal : this.descuento.fijo;
  }
}
