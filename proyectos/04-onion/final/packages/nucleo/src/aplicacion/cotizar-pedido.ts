import type { ArmarPedido } from './armar-pedido';
import type { Cotizacion, PeticionRealizar } from './tipos';

// #region cotizar-pedido
/** Cuánto costaría este pedido, con el envío y el cupón. No guarda nada ni gasta el cupón. */
export class CotizarPedido {
  constructor(private readonly armar: ArmarPedido) {}

  async ejecutar(p: PeticionRealizar): Promise<Cotizacion> {
    const { pedido } = await this.armar.ejecutar(p);
    return {
      subtotalCentavos: pedido.subtotal.centavos, envioCentavos: pedido.envio.centavos,
      descuentoCentavos: pedido.descuento.centavos, totalCentavos: pedido.total.centavos,
    };
  }
}
// #endregion cotizar-pedido
