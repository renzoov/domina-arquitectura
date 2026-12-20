// Reglas puras que valen igual en la API y en la app. La app las usa para avisar antes;
// la API las vuelve a comprobar siempre.
import type { EstadoDelPedido } from './tipos';

// #region reglas-compartidas
// #region total-y-minimo
export function calcularTotal(lineas: { precio: number; cantidad: number }[]): number {
  return lineas.reduce((suma, l) => suma + l.precio * l.cantidad, 0);
}

export function llegaAlMinimo(total: number, minimo: number): boolean {
  return total >= minimo;
}
// #endregion total-y-minimo

// #region puede-cancelarse
export function puedeCancelarse(pedido: { estado: EstadoDelPedido }): boolean {
  return pedido.estado === 'pendiente';
}
// #endregion puede-cancelarse
// #endregion reglas-compartidas
