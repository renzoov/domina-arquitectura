import { formatearDolares } from '@pedidos/compartido';
import type { DetalleDePedido } from '@pedidos/nucleo';

// #region presentar-pedido
const MENSAJES: Record<DetalleDePedido['estado'], string> = {
  pendiente: 'Esperando que el restaurante lo acepte',
  en_cocina: 'Tu pedido está en cocina',
  en_camino: 'Tu pedido va en camino',
  entregado: 'Entregado',
  cancelado: 'Cancelado',
};

export function presentarPedido(r: DetalleDePedido) {
  return {
    id: r.id,
    estado: r.estado,
    restaurante: r.restaurante,
    mensaje: MENSAJES[r.estado],
    total: formatearDolares(r.totalCentavos),
    lineas: r.lineas.map((l) => `${l.cantidad} × ${l.plato}`),
    cargos: [
      r.envioCentavos ? `Envío: ${formatearDolares(r.envioCentavos)}` : 'Envío gratis',
      ...(r.descuentoCentavos ? [`Cupón: −${formatearDolares(r.descuentoCentavos)}`] : []),
    ],
    mostrarCancelar: r.sePuedeCancelar,
    llegada: r.llegada && `Llega en ${r.llegada.minimo} a ${r.llegada.maximo} min`,
  };
}
// #endregion presentar-pedido
