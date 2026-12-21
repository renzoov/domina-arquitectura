import { Dinero } from '@pedidos/compartido';
import { porEscribir } from '../../compartido/dominio/por-escribir';
import { PedidoId } from '../../compartido/dominio/ids';
import type { BusDeEventos } from '../../compartido/infraestructura/bus';
import { ComandaEmpezadaV1, ComandaListaV1 } from '../cocina/eventos';
import { PagoConfirmadoV1, PagoRechazadoV1 } from '../pagos/eventos';
import type { DepsPedidos } from './deps';
import type { Pedido } from './dominio/pedido';
import { PedidoCanceladoV1, PedidoRechazadoV1 } from './eventos';
import { CuponAplicadoV1 } from './infraestructura/traducir-eventos';

/** A qué reacciona Pedidos. Todas toleran que el evento llegue dos veces, o cuando el pedido ya está en otra cosa. */
export function suscribirPedidos(bus: BusDeEventos, deps: DepsPedidos) {
  const cambiar = async (pedidoId: string, cambio: (p: Pedido) => void) => {
    const pedido = await deps.pedidos.obtener(PedidoId.desde(pedidoId));
    cambio(pedido);
    await deps.pedidos.guardar(pedido);
  };
  bus.al(PagoConfirmadoV1, (e) => cambiar(e.pedidoId, (p) => p.registrarPago(Dinero.centavos(e.cobradoCentavos), deps.reloj.ahora())));
  bus.al(PagoRechazadoV1, (e) => cambiar(e.pedidoId, (p) => {
    if (p.estado === 'aceptado') p.cancelar(`pago rechazado: ${e.motivo}`, deps.reloj.ahora());
    else if (p.estado !== 'cancelado') deps.log.warn({ pedidoId: p.id }, 'no se pudo cobrar y la cocina ya empezó: lo ve soporte');
  }));
  bus.al(ComandaEmpezadaV1, (e) => cambiar(e.pedidoId, (p) => { if (p.estado === 'aceptado') p.entrarACocina(); }));
  bus.al(ComandaListaV1, (e) => cambiar(e.pedidoId, (p) => { if (p.estado === 'en_cocina') p.marcarEntregado(); }));
  // Falta: registrar el uso del cupón en la tabla usosDeCupon. Si otro pedido del mismo cliente llegó antes, quitarCupon().
  // Tiene que dar lo mismo si el evento llega dos veces.
  bus.al(CuponAplicadoV1, async (_e) => porEscribir('registrar el uso del cupón'));
  const liberarCupon = async (_e: { pedidoId: string }) => { /* Falta: borrar el uso de ese pedido */ };
  bus.al(PedidoCanceladoV1, liberarCupon);
  bus.al(PedidoRechazadoV1, liberarCupon);
}
