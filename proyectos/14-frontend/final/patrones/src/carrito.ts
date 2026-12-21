export interface Plato { id: string; nombre: string; precioCentavos: number; disponible: boolean }
export interface Linea { plato: Plato; cantidad: number }

export const agregarLinea = (lineas: Linea[], plato: Plato): Linea[] => (lineas.some((l) => l.plato.id === plato.id)
  ? lineas.map((l) => (l.plato.id === plato.id ? { ...l, cantidad: l.cantidad + 1 } : l)) : [...lineas, { plato, cantidad: 1 }]);
export const totalDe = (lineas: Linea[]) => lineas.reduce((t, l) => t + l.plato.precioCentavos * l.cantidad, 0);
export const enDolares = (centavos: number) => `US$ ${(centavos / 100).toFixed(2)}`;

export const PIZZA: Plato = { id: 'pizza', nombre: 'Pizza', precioCentavos: 1_250, disponible: true };
export const SOPA: Plato = { id: 'sopa', nombre: 'Sopa', precioCentavos: 700, disponible: false };
