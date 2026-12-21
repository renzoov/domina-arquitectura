import { eq } from 'drizzle-orm';
import { z } from 'zod';
import { PedidoId } from '../../../../compartido/dominio/ids';
import { comando } from '../../../../compartido/infraestructura/pipeline';
import type { DepsPedidos } from '../deps';
import { PedidoNoEncontrado } from '../dominio/errores';
import { seguimiento } from '../infraestructura/esquema';

const delCliente = z.object({ pedidoId: z.uuid(), clienteId: z.uuid() });
const delRestaurante = z.object({ pedidoId: z.uuid(), restauranteId: z.uuid() });
export const cuerpoRechazar = z.object({ motivo: z.enum(['cerrado', 'plato_agotado', 'demasiada_demanda']) });

/** Lo carga solo si es de quien pregunta: el pedido de otro no existe. */
async function suyo({ pedidos }: DepsPedidos, p: { pedidoId: string; clienteId?: string; restauranteId?: string }) {
  const pedido = await pedidos.obtener(PedidoId.desde(p.pedidoId));
  if (pedido.clienteId !== p.clienteId && pedido.restaurante.id !== p.restauranteId) throw new PedidoNoEncontrado();
  return pedido;
}

// #region pagar
/** Llama a Pagos porque necesita su respuesta: sin intento, no hay nada que mostrar. Si el pago salió bien lo dirá un evento. */
export const pagarPedido = comando('pagar-pedido', delCliente, async (p, deps: DepsPedidos) => {
  const pedido = await suyo(deps, p);
  pedido.asegurarQueSePuedePagar();
  const anotar = (pago: 'en_proceso' | 'sin_pagar') => deps.db.update(seguimiento).set({ pago }).where(eq(seguimiento.pedidoId, pedido.id));
  await anotar('en_proceso');                          // antes de cobrar: la confirmación puede llegar enseguida
  const { intentoId } = await deps.pagos.cobrar({ pedidoId: pedido.id, montoCentavos: pedido.total.centavos })
    .catch(async (e) => { await anotar('sin_pagar'); throw e; });
  return { intentoId };
});
// #endregion pagar

export const cancelarPedido = comando('cancelar-pedido', delCliente, async (p, deps: DepsPedidos): Promise<void> => {
  const pedido = await suyo(deps, p);
  if (pedido.estado === 'cancelado') return;           // pulsó dos veces
  pedido.cancelar('el cliente se arrepintió', deps.reloj.ahora());
  await deps.pedidos.guardar(pedido);
});

export const aceptarPedido = comando('aceptar-pedido', delRestaurante, async (p, deps: DepsPedidos): Promise<void> => {
  const pedido = await suyo(deps, p);
  pedido.aceptar(deps.reloj.ahora());
  await deps.pedidos.guardar(pedido);
});

export const rechazarPedido = comando('rechazar-pedido', delRestaurante.extend(cuerpoRechazar.shape), async (p, deps: DepsPedidos): Promise<void> => {
  const pedido = await suyo(deps, p);
  pedido.rechazar(p.motivo, deps.reloj.ahora());
  await deps.pedidos.guardar(pedido);
});
