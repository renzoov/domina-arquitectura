import { Dinero } from '@pedidos/compartido';
import { PedidoId } from '../../../compartido/dominio/ids';
import { conReintento } from '../../../compartido/infraestructura/pipeline';
import type { DepsPedidos } from './deps';
import type { Pedido } from './dominio/pedido';

// #region reacciones
/** Lo que cambia el pedido. Cada cambio mira el estado antes: un aviso repetido, o que llega tarde, no hace nada. */
export function suscribirPedidos({ bus, pedidos, reloj }: DepsPedidos) {
  const conPedido = (id: string, cambio: (p: Pedido) => void) => conReintento(async () => {
    const pedido = await pedidos.obtener(PedidoId.desde(id));
    cambio(pedido);
    await pedidos.guardar(pedido);
  });
  bus.al('PagoConfirmado', 'pedidos', (e) => conPedido(e.pedidoId, (p) => p.registrarPago(Dinero.centavos(e.montoCentavos))));
  bus.al('PreparacionIniciada', 'pedidos', (e) => conPedido(e.pedidoId, (p) => p.entrarACocina()));
  bus.al('EntregaCompletada', 'pedidos', (e) => conPedido(e.pedidoId, (p) => p.marcarEntregado()));
  bus.al('ComandaAnulada', 'pedidos', (e) => conPedido(e.pedidoId, (p) => p.confirmarCancelacion(reloj.ahora())));
  bus.al('AnulacionRechazada', 'pedidos', (e) => conPedido(e.pedidoId, (p) => p.seguirAdelante(reloj.ahora())));
}
// #endregion reacciones
