import { Dinero } from '../modelo/valores';

// #region estimador-de-envio
/** Lo mismo que cobra la API, para mostrarlo antes de pedir. La API tiene la última palabra. */
const GRATIS_DESDE = Dinero.centavos(3_000);
const MINIMO = Dinero.centavos(200);

export function estimarEnvio(subtotal: Dinero, tarifaPorKm: Dinero, distanciaKm: number): Dinero {
  if (!subtotal.esMenorQue(GRATIS_DESDE)) return Dinero.cero();
  const porDistancia = Dinero.centavos(Math.round(tarifaPorKm.centavos * distanciaKm));
  return porDistancia.esMenorQue(MINIMO) ? MINIMO : porDistancia;
}
// #endregion estimador-de-envio
