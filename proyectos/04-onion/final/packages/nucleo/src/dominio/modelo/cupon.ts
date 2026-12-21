import { CuponInvalido } from '../errores';
import type { Dinero } from './dinero';

// #region cupon
export class Cupon {
  private constructor(
    readonly codigo: string,
    readonly descuento: Dinero,
    readonly minimo: Dinero,
    readonly valeHasta: Date,   // el primer instante en que ya no sirve
  ) {}

  static crear(p: { codigo: string; descuento: Dinero; minimo: Dinero; valeHasta: Date }) {
    if (p.descuento.esMayorQue(p.minimo)) throw new CuponInvalido('El descuento no puede superar el mínimo');
    return new Cupon(p.codigo, p.descuento, p.minimo, p.valeHasta);
  }

  estaVigente(hoy: Date): boolean { return hoy < this.valeHasta; }
  llegaAlMinimo(subtotal: Dinero): boolean { return !subtotal.esMenorQue(this.minimo); }
}
// #endregion cupon
