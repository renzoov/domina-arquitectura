import { UbicacionInvalida } from '../errores';

// #region ubicacion
/** Un punto en el mapa: el restaurante o el lugar de entrega. Rechaza coordenadas imposibles. */
export class Ubicacion {
  private constructor(readonly latitud: number, readonly longitud: number) {}

  static en(latitud: number, longitud: number): Ubicacion {
    if (!(Math.abs(latitud) <= 90 && Math.abs(longitud) <= 180)) throw new UbicacionInvalida(latitud, longitud);
    return new Ubicacion(latitud, longitud);
  }
}
// #endregion ubicacion
