import type { Cupon } from '@pedidos/contratos-app';

export interface Linea { platoId: string; cantidad: number }
export interface LineaConPrecio extends Linea { nombre: string; precioCentavos: number }
interface PlatoDelMenu { id: string; nombre: string; precioCentavos: number; disponible: boolean }
export const MAXIMO = 20;

// #region reglas
/** Sin React y sin store: la misma pizza dos veces es una línea con cantidad 2. */
export function agregarLinea(lineas: Linea[], platoId: string): Linea[] {
  return lineas.some((l) => l.platoId === platoId)
    ? lineas.map((l) => (l.platoId === platoId ? { ...l, cantidad: Math.min(MAXIMO, l.cantidad + 1) } : l))
    : [...lineas, { platoId, cantidad: 1 }];
}
export const quitarLinea = (lineas: Linea[], platoId: string): Linea[] =>
  lineas.map((l) => (l.platoId === platoId ? { ...l, cantidad: l.cantidad - 1 } : l)).filter((l) => l.cantidad > 0);

/** El carrito recuerda qué y cuánto. Los precios son siempre los del menú de ahora; lo que ya no se vende, no aparece. */
export const conPrecios = (lineas: Linea[], platos: PlatoDelMenu[]): LineaConPrecio[] =>
  lineas.flatMap((l) => platos.filter((p) => p.id === l.platoId && p.disponible).map(({ nombre, precioCentavos }) => ({ ...l, nombre, precioCentavos })));

const descuento = (c: Cupon, bruto: number) => (c.tipo === 'fijo' ? c.valor : Math.floor((bruto * c.valor) / 100));
/** Es para mostrar. El que se cobra lo calcula el servidor. */
export const totalCentavos = (lineas: LineaConPrecio[], cupon: Cupon | null = null) => {
  const bruto = lineas.reduce((t, l) => t + l.precioCentavos * l.cantidad, 0);
  return cupon ? Math.max(0, bruto - descuento(cupon, bruto)) : bruto;
};
// #endregion reglas
