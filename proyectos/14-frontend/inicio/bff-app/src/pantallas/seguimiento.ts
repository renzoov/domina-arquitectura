import type { PantallaSeguimiento } from '@pedidos/contratos-app';
import type { Servicios } from '../servicios';
/** Una llamada de la app, dos de aquí hacia adentro, a la vez. */
export async function armarSeguimiento({ pedidos, reparto }: Servicios, id: string, clienteId: string): Promise<PantallaSeguimiento> {
  // Falta: pide las dos cosas a la vez. Sin el pedido no hay pantalla. La entrega es un extra: si Reparto no contesta en 400 ms, van null.
  // `puedeCancelar` ya viene decidido en el pedido: aquí no se calcula.
  void reparto;
  const p = await pedidos.obtener(id, { clienteId, timeoutMs: 800 });
  return { id: p.id, restaurante: p.restaurante, estado: p.estado, puedeCancelar: false, lineas: [], totalTexto: '', etaMin: null, repartidor: null };
}
