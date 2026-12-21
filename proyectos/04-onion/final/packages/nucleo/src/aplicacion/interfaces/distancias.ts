import type { Ubicacion } from '../../dominio/modelo/ubicacion';

// #region distancias
export interface Distancias {
  /** Kilómetros entre dos ubicaciones. Si no se puede saber, lanza DistanciaNoDisponible: nunca devuelve cero. */
  entre(origen: Ubicacion, destino: Ubicacion): Promise<number>;
}
// #endregion distancias
