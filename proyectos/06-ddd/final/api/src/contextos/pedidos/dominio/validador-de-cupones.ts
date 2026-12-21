import type { Dinero } from '@pedidos/compartido';
import type { RestauranteId } from '../../../compartido/dominio/ids';
import type { Cupon } from './cupon';
import type { MotivoDelCupon } from './errores';

// #region validador-de-cupones
export type ResultadoDelCupon = { aplica: true; descuento: Dinero } | { aplica: false; motivo: MotivoDelCupon };

export class ValidadorDeCupones {
  validar(c: Cupon, ctx: { subtotal: Dinero; restauranteId: RestauranteId; usosDelCliente: number; ahora: Date }): ResultadoDelCupon {
    if (ctx.usosDelCliente > 0) return { aplica: false, motivo: 'ya_usado' };
    if (ctx.ahora >= c.valeHasta) return { aplica: false, motivo: 'vencido' };
    if (ctx.subtotal.esMenorQue(c.minimo)) return { aplica: false, motivo: 'no_llega_al_minimo' };
    if (c.restaurantes && !c.restaurantes.includes(ctx.restauranteId)) return { aplica: false, motivo: 'restaurante_no_incluido' };
    return { aplica: true, descuento: c.descuentoPara(ctx.subtotal) };   // fijo o porcentaje
  }
}
// #endregion validador-de-cupones
