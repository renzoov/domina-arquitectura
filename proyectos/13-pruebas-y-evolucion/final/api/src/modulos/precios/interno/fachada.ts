import * as nuevo from './nuevo';
import type { PedidoPorCalcular, Precio, Promocion } from './tipos';
import * as viejo from './viejo';

// #region fachada
/** Lo que el nuevo SÍ sabe hacer. Un tipo que nadie consideró va al viejo, que siempre lo hizo. */
const CUBIERTAS: Promocion['tipo'][] = ['porcentaje', 'monto-fijo'];   // los combos siguen en el viejo
export const cubiertoPorElNuevo = (p: PedidoPorCalcular) => p.promociones.every((x) => CUBIERTAS.includes(x.tipo));

/** Cuántas veces se usó cada uno. Cuando «viejo» deje de crecer, se puede borrar. */
export const usos = { viejo: 0, nuevo: 0 };

export function calcularPrecio(pedido: PedidoPorCalcular): Precio {
  const cual = cubiertoPorElNuevo(pedido) ? 'nuevo' : 'viejo';
  usos[cual]++;
  return { viejo, nuevo }[cual].calcular(pedido);
}
// #endregion fachada
