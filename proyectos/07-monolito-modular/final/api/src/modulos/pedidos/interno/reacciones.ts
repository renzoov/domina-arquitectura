import { Dinero } from '@pedidos/compartido';
import { eq } from 'drizzle-orm';
import { PedidoId } from '../../../compartido/dominio/ids';
import { conReintento } from '../../../compartido/infraestructura/pipeline';
import type { DepsPedidos } from './deps';
import type { Pedido } from './dominio/pedido';
import { seguimiento } from './infraestructura/esquema';

// #region reacciones
/** Todas toleran que el evento llegue dos veces, o cuando el pedido ya está en otra cosa. */
export function suscribirPedidos({ bus, db, pedidos, reloj }: DepsPedidos) {
  const conPedido = (id: string, cambio: (p: Pedido) => void) => conReintento(async () => {
    const pedido = await pedidos.obtener(PedidoId.desde(id));
    cambio(pedido);
    await pedidos.guardar(pedido);
  });
  const anotar = (id: string, datos: Partial<typeof seguimiento.$inferInsert>) => db.update(seguimiento).set(datos).where(eq(seguimiento.pedidoId, id));

  bus.al('PagoConfirmado', 'pedidos', async (e) => {
    await conPedido(e.pedidoId, (p) => p.registrarPago(Dinero.centavos(e.montoCentavos), reloj.ahora()));
    await anotar(e.pedidoId, { pago: 'pagado' });
  });
  bus.al('PagoRechazado', 'pedidos', async (e) => { await anotar(e.pedidoId, { pago: 'rechazado' }); });      // puede probar con otra tarjeta
  bus.al('ComandaEmpezada', 'pedidos', (e) => conPedido(e.pedidoId, (p) => { if (p.estado === 'aceptado') p.entrarACocina(); }));
  bus.al('RepartidorAsignado', 'pedidos', async (e) => { await anotar(e.pedidoId, { entrega: 'en_camino', repartidor: e.repartidor }); });
  bus.al('EntregaCompletada', 'pedidos', async (e) => {
    await conPedido(e.pedidoId, (p) => { if (p.estado === 'en_cocina') p.marcarEntregado(); });
    await anotar(e.pedidoId, { entrega: 'entregado' });
  });
}
// #endregion reacciones
