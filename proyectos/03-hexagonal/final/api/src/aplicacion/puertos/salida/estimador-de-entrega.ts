import type { Ubicacion } from '../../dominio/ubicacion';

// #region estimador-de-entrega
export interface Viaje { minutos: number; aproximado: boolean }   // solo el viaje, sin la preparación

export interface EstimadorDeEntrega {
  estimar(origen: Ubicacion, destino: Ubicacion): Promise<Viaje>;
}
// #endregion estimador-de-entrega
