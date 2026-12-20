import type { Restaurante } from './tipos';

// Las reglas que también usa la app viven en @pedidos/compartido; aquí se reexportan para que
// el negocio tenga todas sus reglas en un solo lugar.
export { calcularTotal, llegaAlMinimo, puedeCancelarse } from '@pedidos/compartido';

// #region esta-abierto
export function estaAbierto(r: Pick<Restaurante, 'abre' | 'cierra'>, ahora: Date): boolean {
  const minutos = ahora.getHours() * 60 + ahora.getMinutes();
  // abre y cierra, en minutos desde medianoche. Si cierra es menor que abre, cierra al día siguiente.
  return r.abre < r.cierra
    ? minutos >= r.abre && minutos < r.cierra
    : minutos >= r.abre || minutos < r.cierra;
}
// #endregion esta-abierto
