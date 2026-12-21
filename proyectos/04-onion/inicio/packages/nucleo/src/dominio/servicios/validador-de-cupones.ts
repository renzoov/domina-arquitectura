import type { Cupon } from '../modelo/cupon';
import type { Dinero } from '../modelo/dinero';
import { porEscribir } from '../por-escribir';

export type ResultadoDelCupon =
  | { aplica: true; descuento: Dinero }
  | { aplica: false; motivo: 'vencido' | 'no_llega_al_minimo' | 'ya_usado' };

// Lección «El dominio»
export class ValidadorDeCupones {
  /** Recibe los usos ya contados y la fecha: no los busca. En orden: ya usado, vencido, no llega al mínimo. */
  validar(cupon: Cupon, subtotal: Dinero, usosDelCliente: number, hoy: Date): ResultadoDelCupon {
    return porEscribir('ValidadorDeCupones.validar');
  }
}
