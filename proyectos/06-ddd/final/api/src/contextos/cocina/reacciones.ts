import { and, eq } from 'drizzle-orm';
import type { BusDeEventos } from '../../compartido/infraestructura/bus';
import type { Deps } from '../../compartido/infraestructura/deps';
import { PedidoAceptadoV1, PedidoCanceladoV1 } from '../pedidos/eventos';
import { comandas } from './esquema';

/** Para Cocina no hay «pedidos»: hay comandas. No le interesan el precio, el cupón ni la dirección. */
export function suscribirCocina(bus: BusDeEventos, { db }: Deps) {
  bus.al(PedidoAceptadoV1, async (e) => {
    const platos = e.platos.map(({ nombre, cantidad }) => ({ nombre, cantidad }));
    await db.insert(comandas).values({ pedidoId: e.pedidoId, restauranteId: e.restauranteId, platos }).onConflictDoNothing();
  });
  bus.al(PedidoCanceladoV1, async (e) => {
    await db.update(comandas).set({ estado: 'descartada' }).where(and(eq(comandas.pedidoId, e.pedidoId), eq(comandas.estado, 'por_preparar')));
  });
}
