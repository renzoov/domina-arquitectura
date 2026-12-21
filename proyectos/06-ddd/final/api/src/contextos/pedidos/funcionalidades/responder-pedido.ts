import { z } from 'zod';
import { PedidoId } from '../../../compartido/dominio/ids';
import { comando } from '../../../compartido/infraestructura/pipeline';
import type { DepsPedidos } from '../deps';
import { PedidoNoEncontrado } from '../dominio/errores';

export const cuerpoRechazar = z.object({ motivo: z.enum(['cerrado', 'plato_agotado', 'demasiada_demanda']) });
const esquema = z.object({ pedidoId: z.uuid(), restauranteId: z.uuid() });

async function elSuyo({ pedidos }: DepsPedidos, p: z.infer<typeof esquema>) {
  const pedido = await pedidos.obtener(PedidoId.desde(p.pedidoId));
  if (pedido.restauranteId !== p.restauranteId) throw new PedidoNoEncontrado();
  return pedido;
}

/** Las dos respuestas del restaurante. */
export const aceptarPedido = comando('aceptar-pedido', esquema, async (p, deps: DepsPedidos): Promise<void> => {
  const pedido = await elSuyo(deps, p);
  pedido.aceptar(deps.reloj.ahora());
  await deps.pedidos.guardar(pedido);
});

export const rechazarPedido = comando('rechazar-pedido', esquema.extend(cuerpoRechazar.shape), async (p, deps: DepsPedidos): Promise<void> => {
  const pedido = await elSuyo(deps, p);
  pedido.rechazar(p.motivo, deps.reloj.ahora());
  await deps.pedidos.guardar(pedido);
});
