import type { Dinero } from '@pedidos/compartido';
import type { PedidoId } from '../../../../compartido/dominio/ids';
import type { MotivoDeRechazo } from './estado';

/** Lo que le pasó a un pedido, con los tipos del modelo. Fuera del módulo salen los de @pedidos/contratos. */
export type EventoDePedido = { pedidoId: PedidoId; ocurrioEn: Date } & (
  | { tipo: 'PedidoRealizado' }
  | { tipo: 'PedidoAceptado'; estimadoPara: Date }
  | { tipo: 'PedidoRechazado'; motivo: MotivoDeRechazo; reembolsar: Dinero }
  | { tipo: 'PedidoCancelado'; motivo: string; reembolsar: Dinero }
  | { tipo: 'CancelacionPedida'; motivo: string }
  | { tipo: 'CancelacionRechazada' });
