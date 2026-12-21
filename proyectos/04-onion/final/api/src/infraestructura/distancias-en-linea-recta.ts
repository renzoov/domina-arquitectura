import type { Distancias } from '@pedidos/nucleo';
import type { Ubicacion } from '@pedidos/nucleo/modelo';

const RADIO_KM = 6371;
const rad = (grados: number) => (grados * Math.PI) / 180;

/** Para desarrollar sin una API de mapas: la distancia en línea recta, siempre algo menor que la de las calles. */
export class DistanciasEnLineaRecta implements Distancias {
  async entre(o: Ubicacion, d: Ubicacion): Promise<number> {
    const a = Math.sin(rad(d.latitud - o.latitud) / 2) ** 2
      + Math.cos(rad(o.latitud)) * Math.cos(rad(d.latitud)) * Math.sin(rad(d.longitud - o.longitud) / 2) ** 2;
    return 2 * RADIO_KM * Math.asin(Math.sqrt(a));
  }
}
