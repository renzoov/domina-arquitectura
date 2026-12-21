export type Comision =
  | { tipo: 'porcentaje'; porcentaje: number }
  | { tipo: 'fija'; centavosPorPedido: number }
  | { tipo: 'escalonada'; tramos: { desdePedidos: number; porcentaje: number }[] };
export interface Venta { pedidoId: string; totalCentavos: number }
export interface Liquidacion { pedidos: number; ventasCentavos: number; comisionCentavos: number; aPagarCentavos: number }
export function liquidar(_ventas: Venta[], _comision: Comision): Liquidacion {
  // Falta: trae aquí el cálculo de liquidar-mes.ts, sin la base. Cuando los casos grabados pasen, agrega la comisión escalonada:
  // vale el tramo más alto que alcanza la cantidad de pedidos del mes, y se aplica a todos.
  return { pedidos: 0, ventasCentavos: 0, comisionCentavos: 0, aPagarCentavos: 0 };
}
