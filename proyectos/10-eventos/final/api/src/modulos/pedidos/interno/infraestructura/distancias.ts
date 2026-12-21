import { ErrorDeDominio } from '../../../../compartido/dominio/error-de-dominio';

interface Punto { latitud: number; longitud: number }
export interface Distancias { entre(origen: Punto, destino: Punto): Promise<number> }   // en kilómetros

export class DistanciaNoDisponible extends ErrorDeDominio {
  readonly codigo = 'distancia_no_disponible';
  constructor() { super('No pudimos calcular el envío. Inténtalo de nuevo en un momento'); }
}

export const distanciasPorMapas = (url: string, clave: string, esperaMs = 2000): Distancias => ({
  async entre(o, d) {
    const ruta = new URLSearchParams({ from: `${o.latitud},${o.longitud}`, to: `${d.latitud},${d.longitud}`, key: clave });
    try {
      const r = await fetch(`${url}/route?${ruta}`, { signal: AbortSignal.timeout(esperaMs) });
      if (!r.ok) throw new Error(`Mapas respondió ${r.status}`);
      const { routes } = await r.json() as { routes: [{ distance_meters: number }] };
      return routes[0].distance_meters / 1000;
    } catch (causa) {
      console.error('[mapas]', causa);
      throw new DistanciaNoDisponible();   // nunca un cero silencioso
    }
  },
});

const rad = (grados: number) => (grados * Math.PI) / 180;
/** Para desarrollar sin una API de mapas. */
export const distanciasEnLineaRecta: Distancias = {
  async entre(o, d) {
    const a = Math.sin(rad(d.latitud - o.latitud) / 2) ** 2
      + Math.cos(rad(o.latitud)) * Math.cos(rad(d.latitud)) * Math.sin(rad(d.longitud - o.longitud) / 2) ** 2;
    return 2 * 6371 * Math.asin(Math.sqrt(a));
  },
};
