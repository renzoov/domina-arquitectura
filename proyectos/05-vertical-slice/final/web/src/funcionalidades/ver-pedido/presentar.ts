import { formatearDolares } from '../../compartido/formato';

type Estado = 'pendiente' | 'en_cocina' | 'en_camino' | 'entregado' | 'cancelado';
export interface DatosDelPedido {
  estado: Estado; restaurante: string; lineas: { nombre: string; cantidad: number }[];
  envioCentavos: number; descuentoCentavos: number; totalCentavos: number; estimadoMin: number | null;
}

const PASOS: Estado[] = ['pendiente', 'en_cocina', 'en_camino', 'entregado'];
const TITULOS: Record<Estado, string> = {
  pendiente: 'Esperando que el restaurante lo acepte',
  en_cocina: 'Tu pedido está en cocina',
  en_camino: 'Tu pedido va en camino',
  entregado: 'Entregado. ¡Buen provecho!',
  cancelado: 'Pedido cancelado',
};

export function presentar(p: DatosDelPedido) {
  return {
    titulo: TITULOS[p.estado],
    progreso: p.estado === 'cancelado' ? 0 : ((PASOS.indexOf(p.estado) + 1) / PASOS.length) * 100,
    detalle: [p.restaurante, formatearDolares(p.totalCentavos), p.estimadoMin !== null && `llega en unos ${p.estimadoMin} min`].filter(Boolean).join(' · '),
    lineas: [
      ...p.lineas.map((l) => `${l.cantidad} × ${l.nombre}`),
      p.envioCentavos ? `Envío: ${formatearDolares(p.envioCentavos)}` : 'Envío gratis',
      ...(p.descuentoCentavos ? [`Cupón: −${formatearDolares(p.descuentoCentavos)}`] : []),
    ],
  };
}
