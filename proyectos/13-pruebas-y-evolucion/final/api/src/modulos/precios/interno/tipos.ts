/** Una promoción del restaurante. Se aplica sola: el cliente no escribe ningún código. */
export type Promocion =
  | { tipo: 'porcentaje'; porcentaje: number; platoId?: string }            // sobre un plato, o sobre todos
  | { tipo: 'monto-fijo'; centavos: number; minimoCentavos: number }
  | { tipo: 'combo'; platos: string[]; precioCentavos: number };
export interface LineaConPrecio { platoId: string; precioCentavos: number; cantidad: number }
export interface PedidoPorCalcular { lineas: LineaConPrecio[]; promociones: Promocion[] }
export interface Precio { subtotalCentavos: number; descuentoCentavos: number }
