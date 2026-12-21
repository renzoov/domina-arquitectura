import type { BusDeEventos } from '../../compartido/infraestructura/bus';
import { PedidoAceptadoV1, PedidoCanceladoV1, PedidoRealizadoV1, PedidoRechazadoV1 } from '../pedidos/eventos';
import type { Notificador } from './notificador';

const MOTIVOS: Record<string, string> = { cerrado: 'está cerrando', plato_agotado: 'se le agotó un plato', demasiada_demanda: 'tiene demasiados pedidos' };

/** Si un evento llega dos veces, se avisa dos veces. Aquí se acepta: un aviso repetido molesta poco. */
export function suscribirNotificaciones(bus: BusDeEventos, { avisar }: Notificador) {
  bus.al(PedidoRealizadoV1, (e) => avisar({ restaurante: e.restauranteId }, 'Tienes un pedido nuevo por responder'));
  bus.al(PedidoAceptadoV1, (e) => avisar({ cliente: e.clienteId }, 'El restaurante aceptó tu pedido'));
  bus.al(PedidoRechazadoV1, (e) => avisar({ cliente: e.clienteId }, `El restaurante no pudo aceptar tu pedido: ${MOTIVOS[e.motivo] ?? 'no puede atenderlo'}`));
  bus.al(PedidoCanceladoV1, async (e) => { if (e.avisarRestaurante) await avisar({ restaurante: e.restauranteId }, 'Se canceló un pedido que habías aceptado'); });
}
