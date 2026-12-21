import * as nuevo from './nuevo';
import type { PedidoPorCalcular, Precio, Promocion } from './tipos';
import * as viejo from './viejo';
// Falta: decir qué SÍ sabe hacer el nuevo. Mientras la lista esté vacía, todo va al viejo, y nada cambia.
const CUBIERTAS: Promocion['tipo'][] = [];
export const cubiertoPorElNuevo = (p: PedidoPorCalcular) => CUBIERTAS.length > 0 && p.promociones.every((x) => CUBIERTAS.includes(x.tipo));

/** Cuántas veces se usó cada uno. Cuando «viejo» deje de crecer, se puede borrar. */
export const usos = { viejo: 0, nuevo: 0 };

export function calcularPrecio(pedido: PedidoPorCalcular): Precio {
  const cual = cubiertoPorElNuevo(pedido) ? 'nuevo' : 'viejo';
  usos[cual]++;
  return { viejo, nuevo }[cual].calcular(pedido);
}
