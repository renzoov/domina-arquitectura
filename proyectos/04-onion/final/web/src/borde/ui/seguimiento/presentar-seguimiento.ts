import type { EstadoDelPedido } from '@pedidos/compartido';
import type { EstadoParaMostrar } from '../../../nucleo/interfaces';

// #region presentar-seguimiento
const PASOS: EstadoDelPedido[] = ['pendiente', 'en_cocina', 'en_camino', 'entregado'];
const MENSAJES: Record<EstadoDelPedido, string> = {
  pendiente: 'Esperando que el restaurante lo acepte',
  en_cocina: 'Tu pedido está en cocina',
  en_camino: 'Tu pedido va en camino',
  entregado: 'Entregado. ¡Buen provecho!',
  cancelado: 'Pedido cancelado',
};

export function presentarSeguimiento(e: EstadoParaMostrar) {
  const paso = PASOS.indexOf(e.estado);
  return {
    titulo: MENSAJES[e.estado],
    progreso: e.estado === 'cancelado' ? 0 : Math.round(((paso + 1) / PASOS.length) * 100),
    detalle: [e.restaurante, e.total, e.llegada].filter(Boolean).join(' · '),
    lineas: [...e.lineas, ...e.cargos],
    mostrarCancelar: e.sePuedeCancelar,
  };
}
// #endregion presentar-seguimiento
