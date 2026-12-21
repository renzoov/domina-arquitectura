import type { Dinero } from '../modelo/dinero';
import type { Restaurante } from '../modelo/restaurante';
import { porEscribir } from '../por-escribir';

// Lección «Servicios de dominio»
export class CalculadoraDeEnvio {
  /**
   * Gratis desde US$ 30.00 de subtotal. Si no, la tarifa por kilómetro del restaurante, con un mínimo de US$ 2.00.
   * Dinero.por() ya redondea al centavo, y Dinero.mayor() elige entre dos montos.
   */
  costo(subtotal: Dinero, restaurante: Restaurante, distanciaKm: number): Dinero {
    return porEscribir('CalculadoraDeEnvio.costo');
  }
}
