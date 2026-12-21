import { DistanciaNoDisponible, type Distancias } from '@pedidos/nucleo';
import type { Ubicacion } from '@pedidos/nucleo/modelo';

// #region distancias-por-mapas
export class DistanciasPorMapas implements Distancias {
  constructor(private readonly url: string, private readonly clave: string, private readonly esperaMs = 2000) {}

  async entre(o: Ubicacion, d: Ubicacion): Promise<number> {
    const ruta = new URLSearchParams({ from: `${o.latitud},${o.longitud}`, to: `${d.latitud},${d.longitud}`, key: this.clave });
    try {
      const r = await fetch(`${this.url}/route?${ruta}`, { signal: AbortSignal.timeout(this.esperaMs) });
      if (!r.ok) throw new Error(`Mapas respondió ${r.status}`);
      const { routes } = await r.json() as { routes: [{ distance_meters: number }] };
      return routes[0].distance_meters / 1000;     // traduce metros → km
    } catch (causa) {
      console.error('[mapas]', causa);             // el detalle, al registro
      throw new DistanciaNoDisponible();           // falla con ruido: un cero saldría caro
    }
  }
}
// #endregion distancias-por-mapas
