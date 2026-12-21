import type { Dinero } from '../modelo/valores';

/**
 * Lección «Onion en el frontend». Lo mismo que cobra la API: gratis desde US$ 30.00; si no, tarifa por kilómetro
 * redondeada al centavo, con un mínimo de US$ 2.00. La prueba lo compara con el núcleo de la API.
 */
export function estimarEnvio(subtotal: Dinero, tarifaPorKm: Dinero, distanciaKm: number): Dinero {
  throw new Error('Por escribir: estimarEnvio');
}
