import type { EstadoPedido, PantallaSeguimiento } from '@pedidos/contratos-app';

// #region presentar
const TITULOS: Record<EstadoPedido, string> = {
  confirmado: 'Recibimos tu pedido', en_cocina: 'Tu pedido está en cocina', listo: 'Listo: buscando quién lo lleve',
  en_camino: 'Va en camino', entregado: 'Entregado. ¡Buen provecho!', cancelado: 'Pedido cancelado',
};
/** De datos a frases. Una función corriente: no necesita ser un hook. */
export function presentar(p: Pick<PantallaSeguimiento, 'estado' | 'etaMin' | 'repartidor'>) {
  const terminado = p.estado === 'entregado' || p.estado === 'cancelado';
  return {
    titulo: p.estado === 'en_camino' && p.repartidor ? `${p.repartidor} va en camino` : TITULOS[p.estado],
    llegada: terminado ? null : p.etaMin === null ? 'Hora de llegada: calculando…' : `Llega en unos ${p.etaMin} minutos`,
  };
}
// #endregion presentar
