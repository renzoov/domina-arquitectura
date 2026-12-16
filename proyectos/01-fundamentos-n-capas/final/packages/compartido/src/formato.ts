import type { EstadoDelPedido } from './tipos';

/** 4590 → «US$ 45.90» */
export function formatearDolares(centavos: number): string {
  return `US$ ${(centavos / 100).toFixed(2)}`;
}

/** 720 → «12:00» */
export function aHora(minutos: number): string {
  const h = Math.floor(minutos / 60) % 24;
  const m = minutos % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export const TEXTO_DEL_ESTADO: Record<EstadoDelPedido, string> = {
  pendiente: 'pendiente',
  en_cocina: 'en cocina',
  en_camino: 'en camino',
  entregado: 'entregado',
  cancelado: 'cancelado',
};
