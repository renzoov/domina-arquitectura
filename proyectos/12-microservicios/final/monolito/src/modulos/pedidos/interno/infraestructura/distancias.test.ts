import { expect, it, vi } from 'vitest';
import { distanciasConRespaldo, distanciasEnLineaRecta } from './distancias';

const [origen, destino] = [{ latitud: 0, longitud: 0 }, { latitud: 0, longitud: 1 }], log = { info: vi.fn(), error: vi.fn() };

// #region prueba-respaldo
it('sin mapas se sigue vendiendo, con una distancia aproximada, y se deja de insistir', async () => {
  const mapas = { entre: vi.fn(async () => { throw new Error('sin respuesta'); }) };
  const distancias = distanciasConRespaldo(mapas, distanciasEnLineaRecta, log, { minimoDeLlamadas: 3 });
  for (let i = 0; i < 10; i++) expect(await distancias.entre(origen, destino)).toBeCloseTo(111.2 * 1.3, 0);
  expect(mapas.entre).toHaveBeenCalledTimes(3);
});
// #endregion prueba-respaldo
