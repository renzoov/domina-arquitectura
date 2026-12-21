import { Dinero, llegaAlMinimo } from '@pedidos/compartido';

export interface Linea { platoId: string; nombre: string; precioCentavos: number; cantidad: number }

// #region resumen
/** Las mismas cuentas que hace el servidor, con el mismo Dinero. Aquí avisan; allá deciden. */
export function resumir(lineas: Linea[], minimoCentavos: number) {
  const minimo = Dinero.centavos(minimoCentavos);
  const subtotal = lineas.reduce((s, l) => s.mas(Dinero.centavos(l.precioCentavos).por(l.cantidad)), Dinero.cero());
  return { subtotal, falta: llegaAlMinimo(subtotal, minimo) ? null : minimo.menos(subtotal) };
}
// #endregion resumen

export function agregar(lineas: Linea[], plato: Omit<Linea, 'cantidad'>): Linea[] {
  if (!lineas.some((l) => l.platoId === plato.platoId)) return [...lineas, { ...plato, cantidad: 1 }];
  return lineas.map((l) => (l.platoId === plato.platoId ? { ...l, cantidad: Math.min(20, l.cantidad + 1) } : l));
}
export const quitar = (lineas: Linea[], platoId: string): Linea[] =>
  lineas.map((l) => (l.platoId === platoId ? { ...l, cantidad: l.cantidad - 1 } : l)).filter((l) => l.cantidad > 0);
