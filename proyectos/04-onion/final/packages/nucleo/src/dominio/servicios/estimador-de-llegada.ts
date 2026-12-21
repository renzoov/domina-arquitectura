import type { Restaurante } from '../modelo/restaurante';

export interface Llegada { minimo: number; maximo: number }

const KM_POR_MINUTO = 0.3;   // una moto en ciudad: unos 18 km/h
const MARGEN = 15;

/** Cruza el restaurante (cuánto tarda en cocinar) con la distancia: tampoco es regla de una sola entidad. */
export class EstimadorDeLlegada {
  minutos(restaurante: Restaurante, distanciaKm: number): Llegada {
    const minimo = restaurante.minutosDePreparacion + Math.max(1, Math.round(distanciaKm / KM_POR_MINUTO));
    return { minimo, maximo: minimo + MARGEN };
  }
}
