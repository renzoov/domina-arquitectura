export interface Ubicacion { latitud: number; longitud: number }

const RADIO_KM = 6371;
const rad = (grados: number) => (grados * Math.PI) / 180;

/** Kilómetros en línea recta: por las calles siempre son algunos más, por eso el envío del carrito es estimado. */
export function distanciaEnLineaRecta(o: Ubicacion, d: Ubicacion): number {
  const a = Math.sin(rad(d.latitud - o.latitud) / 2) ** 2
    + Math.cos(rad(o.latitud)) * Math.cos(rad(d.latitud)) * Math.sin(rad(d.longitud - o.longitud) / 2) ** 2;
  return 2 * RADIO_KM * Math.asin(Math.sqrt(a));
}
