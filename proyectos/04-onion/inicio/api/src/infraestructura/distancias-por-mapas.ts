import type { Distancias } from '@pedidos/nucleo';
import type { Ubicacion } from '@pedidos/nucleo/modelo';

// Lección «Interfaces adentro, implementaciones afuera»
export class DistanciasPorMapas implements Distancias {
  constructor(private readonly url: string, private readonly clave: string, private readonly esperaMs = 2000) {}

  /**
   * GET {url}/route?from=lat,lon&to=lat,lon&key=…  →  { routes: [{ distance_meters: 3370 }] }
   * Corta a los `esperaMs`, traduce metros a kilómetros y, si algo falla, lanza DistanciaNoDisponible. Nunca cero.
   */
  async entre(o: Ubicacion, d: Ubicacion): Promise<number> { throw new Error('Por escribir: pedir la distancia a la API de mapas'); }
}
