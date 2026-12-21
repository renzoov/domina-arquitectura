export type Comision =
  | { tipo: 'porcentaje'; porcentaje: number }
  | { tipo: 'fija'; centavosPorPedido: number }
  | { tipo: 'escalonada'; tramos: { desdePedidos: number; porcentaje: number }[] };
export interface Venta { pedidoId: string; totalCentavos: number }
export interface Liquidacion { pedidos: number; ventasCentavos: number; comisionCentavos: number; aPagarCentavos: number }

// #region comisiones
/** Cuánto se queda la plataforma por un pedido. Se redondea a favor del restaurante. */
function comisionDe(v: Venta, c: Comision, pedidosDelMes: number): number {
  switch (c.tipo) {
    case 'porcentaje': return Math.floor((v.totalCentavos * c.porcentaje) / 100);
    case 'fija': return Math.min(c.centavosPorPedido, v.totalCentavos);
    case 'escalonada': {      // la nueva: quien vende más paga menos, por todos los pedidos del mes
      const tramo = c.tramos.filter((t) => pedidosDelMes >= t.desdePedidos).sort((a, b) => b.desdePedidos - a.desdePedidos)[0];
      return Math.floor((v.totalCentavos * (tramo?.porcentaje ?? 0)) / 100);
    }
  }
}

export function liquidar(ventas: Venta[], comision: Comision): Liquidacion {
  const ventasCentavos = ventas.reduce((s, v) => s + v.totalCentavos, 0);
  const comisionCentavos = ventas.reduce((s, v) => s + comisionDe(v, comision, ventas.length), 0);
  return { pedidos: ventas.length, ventasCentavos, comisionCentavos, aPagarCentavos: ventasCentavos - comisionCentavos };
}
// #endregion comisiones
