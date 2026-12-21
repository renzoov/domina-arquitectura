import type { Ubicacion } from '../../../aplicacion/dominio/ubicacion';
import type { EstimadorDeEntrega, Viaje } from '../../../aplicacion/puertos/salida/estimador-de-entrega';

const RADIO_KM = 6371, KM_POR_MINUTO = 0.3;   // una moto en ciudad: unos 18 km/h
const rad = (grados: number) => (grados * Math.PI) / 180;

/** Sin servicio externo: la distancia en línea recta y una velocidad media. Por eso siempre es aproximado. */
export class EstimadorPorDistancia implements EstimadorDeEntrega {
  async estimar(origen: Ubicacion, destino: Ubicacion): Promise<Viaje> {
    const a = Math.sin(rad(destino.latitud - origen.latitud) / 2) ** 2
      + Math.cos(rad(origen.latitud)) * Math.cos(rad(destino.latitud)) * Math.sin(rad(destino.longitud - origen.longitud) / 2) ** 2;
    const km = 2 * RADIO_KM * Math.asin(Math.sqrt(a));
    return { minutos: Math.max(1, Math.round(km / KM_POR_MINUTO)), aproximado: true };
  }
}
