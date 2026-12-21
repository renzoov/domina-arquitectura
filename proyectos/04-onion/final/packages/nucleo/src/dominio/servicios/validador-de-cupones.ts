import type { Cupon } from '../modelo/cupon';
import type { Dinero } from '../modelo/dinero';

// #region validador-de-cupones
export type ResultadoDelCupon =
  | { aplica: true; descuento: Dinero }
  | { aplica: false; motivo: 'vencido' | 'no_llega_al_minimo' | 'ya_usado' };

export class ValidadorDeCupones {
  /** Recibe los usos ya contados y la fecha: no los busca. Por eso se prueba con una línea. */
  validar(cupon: Cupon, subtotal: Dinero, usosDelCliente: number, hoy: Date): ResultadoDelCupon {
    if (usosDelCliente > 0) return { aplica: false, motivo: 'ya_usado' };
    if (!cupon.estaVigente(hoy)) return { aplica: false, motivo: 'vencido' };
    if (!cupon.llegaAlMinimo(subtotal)) return { aplica: false, motivo: 'no_llega_al_minimo' };
    return { aplica: true, descuento: cupon.descuento };
  }
}
// #endregion validador-de-cupones
