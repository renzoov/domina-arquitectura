import type { PantallaSeguimiento } from '@pedidos/contratos-app';
import type { Servicios } from '../servicios';

// #region seguimiento
/** Una llamada de la app, dos de aquí hacia adentro, a la vez. */
export async function armarSeguimiento({ pedidos, reparto }: Servicios, id: string, clienteId: string): Promise<PantallaSeguimiento> {
  const [pedido, entrega] = await Promise.allSettled([
    pedidos.obtener(id, { clienteId, timeoutMs: 800 }),
    reparto.entregaDe(id, { timeoutMs: 400 }),                   // es un extra: si tarda, no se espera más
  ]);
  if (pedido.status === 'rejected') throw pedido.reason;         // sin el pedido no hay pantalla
  const p = pedido.value, e = entrega.status === 'fulfilled' ? entrega.value : null;
  return {
    id: p.id, restaurante: p.restaurante, estado: p.estado, puedeCancelar: p.puedeCancelar,      // lo decide Pedidos; aquí solo se pasa
    lineas: p.lineas.map((l) => `${l.cantidad} × ${l.nombre}`),
    totalTexto: `US$ ${(p.totalCentavos / 100).toFixed(2)}`,
    etaMin: e?.etaMin ?? null, repartidor: e?.nombre ?? null,
  };
}
// #endregion seguimiento
