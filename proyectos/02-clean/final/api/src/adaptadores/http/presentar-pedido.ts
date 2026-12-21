import { formatearDolares } from '@pedidos/compartido';
import type { RespuestaVerPedido } from '../../aplicacion/ver-pedido';
import type { EstadoDelPedido } from '../../dominio/pedido';

// #region presentar-pedido
const MENSAJES: Record<EstadoDelPedido, string> = {
  pendiente: 'Esperando que el restaurante lo acepte',
  en_cocina: 'Tu pedido está en cocina',
  en_camino: 'Tu pedido va en camino',
  entregado: 'Entregado',
  cancelado: 'Cancelado',
};

export function presentarPedido(r: RespuestaVerPedido) {
  return {
    id: r.id,
    estado: r.estado,
    restaurante: r.restaurante,
    mensaje: MENSAJES[r.estado],
    total: formatearDolares(r.totalCentavos),
    lineas: r.lineas.map((l) => `${l.cantidad} × ${l.plato}`),
    mostrarCancelar: r.sePuedeCancelar,
  };
}
// #endregion presentar-pedido
