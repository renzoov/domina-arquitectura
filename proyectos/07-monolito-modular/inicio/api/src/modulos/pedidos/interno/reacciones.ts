import { Dinero } from '@pedidos/compartido';
import { eq } from 'drizzle-orm';
import { PedidoId } from '../../../compartido/dominio/ids';
import { conReintento } from '../../../compartido/infraestructura/pipeline';
import type { DepsPedidos } from './deps';
import type { Pedido } from './dominio/pedido';
import { seguimiento } from './infraestructura/esquema';
/** Todas toleran que el evento llegue dos veces, o cuando el pedido ya está en otra cosa. */
export function suscribirPedidos({ bus, db, pedidos, reloj }: DepsPedidos) {
  // Falta:
  // - PagoConfirmado y PagoRechazado: el pedido registra el pago, y `seguimiento.pago` lo muestra.
  // - ComandaEmpezada: el pedido entra a la cocina.
  // - RepartidorAsignado y EntregaCompletada: el seguimiento muestra quién lo lleva, y el pedido termina.
  // Para cambiar un pedido: cargarlo, cambiarlo y guardarlo, dentro de `conReintento`.
  void bus; void db; void pedidos; void reloj;
}
