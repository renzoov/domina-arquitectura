// La regla está escrita dos veces: aquí y en el núcleo de la API. Esta prueba es el plan para que no se
// separen: si alguien cambia una sola, falla. Es el único archivo de la app que mira el núcleo de la API.
import { expect, it } from 'vitest';
import { unRestaurante } from '../../../../packages/nucleo/pruebas/constructores';
import { Dinero as DineroDeLaApi } from '../../../../packages/nucleo/src/dominio/modelo';
import { CalculadoraDeEnvio } from '../../../../packages/nucleo/src/dominio/servicios/calculadora-de-envio';
import { Dinero } from '../modelo/valores';
import { estimarEnvio } from './estimador-de-envio';

// #region prueba-estimador
it.each([[1_200, 0.5], [1_200, 3.37], [2_999, 4], [3_000, 4]])('con subtotal %i y %f km, da lo mismo que la API', (subtotal, km) => {
  const enLaApi = new CalculadoraDeEnvio().costo(DineroDeLaApi.centavos(subtotal), unRestaurante({ tarifaPorKm: 150 }), km);
  expect(estimarEnvio(Dinero.centavos(subtotal), Dinero.centavos(150), km).centavos).toBe(enLaApi.centavos);
});
// #endregion prueba-estimador
