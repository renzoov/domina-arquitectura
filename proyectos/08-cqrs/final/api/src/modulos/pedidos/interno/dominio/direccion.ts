import { DireccionInvalida } from './errores';

/** A dónde va el pedido. Una dirección sin calle no sirve, aunque el mapa sepa dónde queda. */
export class Direccion {
  private constructor(readonly calle: string, readonly latitud: number, readonly longitud: number) { Object.freeze(this); }
  static en(calle: string, latitud: number, longitud: number) {
    if (!calle.trim() || !(Math.abs(latitud) <= 90) || !(Math.abs(longitud) <= 180)) throw new DireccionInvalida();
    return new Direccion(calle.trim(), latitud, longitud);
  }
}
