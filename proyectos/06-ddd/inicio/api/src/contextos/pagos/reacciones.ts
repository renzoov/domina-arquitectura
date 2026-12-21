import { Dinero } from '@pedidos/compartido';
import { porEscribir } from '../../compartido/dominio/por-escribir';
import { eq } from 'drizzle-orm';
import type { BusDeEventos } from '../../compartido/infraestructura/bus';
import type { Deps } from '../../compartido/infraestructura/deps';
import { guardarEventos } from '../../compartido/infraestructura/outbox';
import { PagoTardioV1, PedidoAceptadoV1, PedidoCanceladoV1 } from '../pedidos/eventos';
import type { Cobrador } from './cobrador';
import { cobros } from './esquema';

export interface DepsPagos extends Deps { cobrador: Cobrador }

export function suscribirPagos(bus: BusDeEventos, deps: DepsPagos) {
  const { db, cobrador, reloj } = deps;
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
  const reembolsar = async (e: { pedidoId: string; reembolsarCentavos: number }) => {
    if (e.reembolsarCentavos === 0) return;                          // no se había pagado
    // Falta: anotar el reembolso (si no existe), pedirlo a la pasarela con la referencia del cobro y marcarlo como emitido.
    // Si el evento llega dos veces, se devuelve una sola vez.
    porEscribir('emitir el reembolso');
  };
  bus.al(PedidoCanceladoV1, reembolsar);
  bus.al(PagoTardioV1, reembolsar);
}
