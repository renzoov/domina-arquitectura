import { Dinero } from '../modelo/dinero';
import type { Restaurante } from '../modelo/restaurante';

// #region calculadora-de-envio
export class CalculadoraDeEnvio {
  private static readonly GRATIS_DESDE = Dinero.centavos(3_000);
  private static readonly MINIMO = Dinero.centavos(200);

  costo(subtotal: Dinero, restaurante: Restaurante, distanciaKm: number): Dinero {
    if (!subtotal.esMenorQue(CalculadoraDeEnvio.GRATIS_DESDE)) return Dinero.cero();
    const porDistancia = restaurante.tarifaPorKm.por(distanciaKm);
    return Dinero.mayor(porDistancia, CalculadoraDeEnvio.MINIMO);
  }
}
// #endregion calculadora-de-envio
