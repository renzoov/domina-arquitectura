import type { Dinero } from '@pedidos/compartido';
import type { ClienteId, PedidoId, PlatoId, RestauranteId } from '../../../compartido/dominio/ids';
import type { CodigoDeCupon } from './cupon';
import type { MotivoDeRechazo } from './estado';

// #region eventos
/** Lo que le pasó a un pedido, en pasado y con los tipos del modelo. Fuera del contexto salen otros: los de `../eventos.ts`. */
export type EventoDePedido = { pedidoId: PedidoId; ocurrioEn: Date } & (
  | { tipo: 'PedidoRealizado'; restauranteId: RestauranteId; total: Dinero }
  | { tipo: 'PedidoAceptado'; restauranteId: RestauranteId; clienteId: ClienteId; total: Dinero; platos: { platoId: PlatoId; nombre: string; cantidad: number }[] }
  | { tipo: 'PedidoRechazado'; clienteId: ClienteId; motivo: MotivoDeRechazo }
  | { tipo: 'PedidoCancelado'; restauranteId: RestauranteId; motivo: string; reembolsar: Dinero; avisarRestaurante: boolean }
  | { tipo: 'PagoTardio'; reembolsar: Dinero }
  | { tipo: 'CuponAplicado'; codigo: CodigoDeCupon; clienteId: ClienteId });
// #endregion eventos
