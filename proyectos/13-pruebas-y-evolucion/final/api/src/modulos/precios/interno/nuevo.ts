import type { LineaConPrecio, PedidoPorCalcular, Precio, Promocion } from './tipos';

// #region nuevo
type De<T extends Promocion['tipo']> = Extract<Promocion, { tipo: T }>;
const sumar = (ns: number[]) => ns.reduce((s, n) => s + n, 0);
const mayor = (ns: number[]) => Math.max(0, ...ns);

/** De cada plato vale el mejor porcentaje, y no se acumulan. Se redondea por unidad, hacia abajo. */
const porPorcentaje = (l: LineaConPrecio, promos: De<'porcentaje'>[]) =>
  l.cantidad * mayor(promos.filter((p) => !p.platoId || p.platoId === l.platoId).map((p) => Math.floor((l.precioCentavos * p.porcentaje) / 100)));

/** El mayor de los que alcanzan su mínimo, contando lo que ya se descontó. */
const porMontoFijo = (resto: number, promos: De<'monto-fijo'>[]) => mayor(promos.filter((p) => resto >= p.minimoCentavos).map((p) => p.centavos));

export function calcular({ lineas, promociones }: PedidoPorCalcular): Precio {
  const de = <T extends Promocion['tipo']>(tipo: T) => promociones.filter((p): p is De<T> => p.tipo === tipo);
  const subtotalCentavos = sumar(lineas.map((l) => l.precioCentavos * l.cantidad));
  const porcentajes = sumar(lineas.map((l) => porPorcentaje(l, de('porcentaje'))));
  const descuento = porcentajes + porMontoFijo(subtotalCentavos - porcentajes, de('monto-fijo'));
  return { subtotalCentavos, descuentoCentavos: Math.min(descuento, Math.floor(subtotalCentavos / 2)) };      // nunca más de la mitad
}
// #endregion nuevo
