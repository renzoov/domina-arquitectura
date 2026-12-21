import { porEscribir } from '../por-escribir';
import type { Dinero } from './dinero';

// Lección «El modelo de dominio»
export class Cupon {
  private constructor(
    readonly codigo: string,
    readonly descuento: Dinero,
    readonly minimo: Dinero,
    readonly valeHasta: Date,   // el primer instante en que ya no sirve
  ) {}

  /** Si el descuento supera el mínimo, lanza CuponInvalido: nadie debería pedir y que le paguen. */
  static crear(p: { codigo: string; descuento: Dinero; minimo: Dinero; valeHasta: Date }): Cupon {
    return new Cupon(p.codigo, p.descuento, p.minimo, p.valeHasta);   // falta la regla
  }

  /** En el instante valeHasta ya no sirve. */
  estaVigente(hoy: Date): boolean { return porEscribir('Cupon.estaVigente'); }
  /** Llegar justo al mínimo basta. */
  llegaAlMinimo(subtotal: Dinero): boolean { return porEscribir('Cupon.llegaAlMinimo'); }
}
