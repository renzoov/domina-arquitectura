import type { Log } from '../../../../compartido/infraestructura/deps';
import { conInterruptor, reintentar, type Umbral } from '../../../../compartido/infraestructura/reintentar';

interface Punto { latitud: number; longitud: number }
export interface Distancias { entre(origen: Punto, destino: Punto): Promise<number> }   // en kilómetros

export const distanciasPorMapas = (url: string, clave: string, esperaMs = 800): Distancias => ({
  async entre(o, d) {
    const ruta = new URLSearchParams({ from: `${o.latitud},${o.longitud}`, to: `${d.latitud},${d.longitud}`, key: clave });
    const r = await reintentar((signal) => fetch(`${url}/route?${ruta}`, { signal }), { limiteMs: esperaMs });
    if (!r.ok) throw new Error(`Mapas respondió ${r.status}`);
    const { routes } = await r.json() as { routes: [{ distance_meters: number }] };
    return routes[0].distance_meters / 1000;
  },
});

// #region con-respaldo
/** Sin mapas se puede vender igual: en línea recta, y un tercio más porque las calles no van derecho. Es peor que la ruta, y mucho
 *  mejor que no aceptar pedidos. */
export function distanciasConRespaldo(mapas: Distancias, respaldo: Distancias, log: Log, umbral?: Umbral): Distancias {
  const preguntar = conInterruptor('mapas', (o: Punto, d: Punto) => mapas.entre(o, d), log, umbral);
  return { entre: (o, d) => preguntar(o, d).catch(async (e) => {
    log.info({ error: String(e) }, 'distancia aproximada');
    return await respaldo.entre(o, d) * 1.3;
  }) };
}
// #endregion con-respaldo

const rad = (grados: number) => (grados * Math.PI) / 180;
/** Para desarrollar sin una API de mapas. */
export const distanciasEnLineaRecta: Distancias = {
  async entre(o, d) {
    const a = Math.sin(rad(d.latitud - o.latitud) / 2) ** 2
      + Math.cos(rad(o.latitud)) * Math.cos(rad(d.latitud)) * Math.sin(rad(d.longitud - o.longitud) / 2) ** 2;
    return 2 * 6371 * Math.asin(Math.sqrt(a));
  },
};
