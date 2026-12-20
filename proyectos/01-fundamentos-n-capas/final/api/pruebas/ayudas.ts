import type { Restaurante } from '../src/negocio/tipos';
import { LA_ESQUINA } from '../src/datos/semilla';

/** hora('12:30') → un momento de hoy a esa hora, en la zona del servidor. */
export function hora(texto: string): Date {
  const [h = 0, m = 0] = texto.split(':').map(Number);
  const d = new Date();
  d.setHours(h, m, 0, 0);
  return d;
}

export const laEsquina: Restaurante = {
  id: LA_ESQUINA, nombre: 'Pizzería La Esquina', abre: 12 * 60, cierra: 23 * 60, minimoDeCompra: 2000,
};
