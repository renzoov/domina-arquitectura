import { Dinero } from '@pedidos/compartido';
import { and, eq } from 'drizzle-orm';
import { PedidoId } from '../../compartido/dominio/ids';
import type { BusDeEventos } from '../../compartido/infraestructura/bus';
import { ComandaEmpezadaV1, ComandaListaV1 } from '../cocina/eventos';
import { PagoConfirmadoV1, PagoRechazadoV1 } from '../pagos/eventos';
import type { DepsPedidos } from './deps';
import type { Pedido } from './dominio/pedido';
import { PedidoCanceladoV1, PedidoRechazadoV1 } from './eventos';
import { usosDeCupon } from './infraestructura/esquema';
import { CuponAplicadoV1 } from './infraestructura/traducir-eventos';

/** A qué reacciona Pedidos. Todas toleran que el evento llegue dos veces, o cuando el pedido ya está en otra cosa. */
export function suscribirPedidos(bus: BusDeEventos, deps: DepsPedidos) {
  const cambiar = async (pedidoId: string, cambio: (p: Pedido) => void) => {
    const pedido = await deps.pedidos.obtener(PedidoId.desde(pedidoId));
    cambio(pedido);
    await deps.pedidos.guardar(pedido);
  };

  // #region de-otros-contextos
  bus.al(PagoConfirmadoV1, (e) => cambiar(e.pedidoId, (p) => p.registrarPago(Dinero.centavos(e.cobradoCentavos), deps.reloj.ahora())));
  bus.al(PagoRechazadoV1, (e) => cambiar(e.pedidoId, (p) => {
    if (p.estado === 'aceptado') p.cancelar(`pago rechazado: ${e.motivo}`, deps.reloj.ahora());
    else if (p.estado !== 'cancelado') deps.log.warn({ pedidoId: p.id }, 'no se pudo cobrar y la cocina ya empezó: lo ve soporte');
  }));
  bus.al(ComandaEmpezadaV1, (e) => cambiar(e.pedidoId, (p) => { if (p.estado === 'aceptado') p.entrarACocina(); }));
  bus.al(ComandaListaV1, (e) => cambiar(e.pedidoId, (p) => { if (p.estado === 'en_cocina') p.marcarEntregado(); }));
  // #endregion de-otros-contextos

  // #region usos-de-cupon
  // Transacción 2: el uso del cupón. Dos pedidos a la vez pudieron pasar la validación; aquí solo entra uno.
  bus.al(CuponAplicadoV1, async (e) => {
    const { codigo, clienteId, pedidoId } = e;
    await deps.db.insert(usosDeCupon).values({ codigo, clienteId, pedidoId }).onConflictDoNothing();
    const [uso] = await deps.db.select().from(usosDeCupon).where(and(eq(usosDeCupon.codigo, codigo), eq(usosDeCupon.clienteId, clienteId)));
    if (uso?.pedidoId !== pedidoId) await cambiar(pedidoId, (p) => p.quitarCupon());     // lo ganó el otro
  });
  const liberarCupon = async (e: { pedidoId: string }) => { await deps.db.delete(usosDeCupon).where(eq(usosDeCupon.pedidoId, e.pedidoId)); };
  bus.al(PedidoCanceladoV1, liberarCupon);
  bus.al(PedidoRechazadoV1, liberarCupon);
  // #endregion usos-de-cupon
}
