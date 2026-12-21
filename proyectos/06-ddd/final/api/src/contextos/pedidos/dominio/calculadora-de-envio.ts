import { Dinero } from '@pedidos/compartido';

// #region calculadora-de-envio
const GRATIS_DESDE = Dinero.dolares(30);
const MINIMO = Dinero.dolares(2);

export class CalculadoraDeEnvio {
  costo(subtotal: Dinero, tarifaPorKm: Dinero, km: number): Dinero {
    if (!subtotal.esMenorQue(GRATIS_DESDE)) return Dinero.cero();
    const calculado = tarifaPorKm.por(km);
    return calculado.esMenorQue(MINIMO) ? MINIMO : calculado;
  }
}
// #endregion calculadora-de-envio
