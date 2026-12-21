import { Dinero } from '@pedidos/compartido';
import { and, eq } from 'drizzle-orm';
import type { BusDeEventos } from '../../compartido/infraestructura/bus';
import type { Deps } from '../../compartido/infraestructura/deps';
import { guardarEventos } from '../../compartido/infraestructura/outbox';
import { PagoTardioV1, PedidoAceptadoV1, PedidoCanceladoV1 } from '../pedidos/eventos';
import type { Cobrador } from './cobrador';
import { cobros, reembolsos } from './esquema';

export interface DepsPagos extends Deps { cobrador: Cobrador }

export function suscribirPagos(bus: BusDeEventos, deps: DepsPagos) {
  const { db, cobrador, reloj } = deps;

  // #region cobrar
  bus.al(PedidoAceptadoV1, async ({ pedidoId, totalCentavos }) => {
    await db.insert(cobros).values({ pedidoId, montoCentavos: totalCentavos }).onConflictDoNothing();
    const [cobro] = await db.select().from(cobros).where(eq(cobros.pedidoId, pedidoId));
    if (cobro?.estado !== 'pendiente') return;                       // el evento llegó dos veces

    const r = await cobrador.cobrar({ pedidoId, monto: Dinero.centavos(cobro.montoCentavos) });
    const base = { version: 1, pedidoId, ocurrioEn: reloj.ahora().toISOString() };
    await db.transaction(async (tx) => {
      await tx.update(cobros).set(r.ok ? { estado: 'cobrado', referencia: r.referencia } : { estado: 'rechazado' }).where(eq(cobros.pedidoId, pedidoId));
      await guardarEventos(tx, [r.ok ? { ...base, tipo: 'PagoConfirmado', cobradoCentavos: r.cobrado.centavos }
        : { ...base, tipo: 'PagoRechazado', motivo: r.motivo }]);
    });
  });
  // #endregion cobrar

  // #region reembolsar
  const reembolsar = async (e: { pedidoId: string; reembolsarCentavos: number }) => {
    if (e.reembolsarCentavos === 0) return;                          // no se había pagado
    await db.insert(reembolsos).values({ pedidoId: e.pedidoId, montoCentavos: e.reembolsarCentavos }).onConflictDoNothing();
    const [r] = await db.select({ estado: reembolsos.estado, monto: reembolsos.montoCentavos, referencia: cobros.referencia })
      .from(reembolsos).innerJoin(cobros, eq(cobros.pedidoId, reembolsos.pedidoId)).where(eq(reembolsos.pedidoId, e.pedidoId));
    if (r?.estado !== 'pendiente' || !r.referencia) return;          // ya se devolvió
    await cobrador.reembolsar(r.referencia, Dinero.centavos(r.monto));
    await db.update(reembolsos).set({ estado: 'emitido' }).where(and(eq(reembolsos.pedidoId, e.pedidoId), eq(reembolsos.estado, 'pendiente')));
  };
  bus.al(PedidoCanceladoV1, reembolsar);
  bus.al(PagoTardioV1, reembolsar);
  // #endregion reembolsar
}
