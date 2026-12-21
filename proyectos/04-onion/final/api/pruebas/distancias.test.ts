// La API de mapas, contra un servidor local que se hace pasar por ella.
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { DistanciaNoDisponible } from '@pedidos/nucleo';
import { Ubicacion } from '@pedidos/nucleo/modelo';
import { afterEach, expect, it, vi } from 'vitest';
import { DistanciasEnLineaRecta } from '../src/infraestructura/distancias-en-linea-recta';
import { DistanciasPorMapas } from '../src/infraestructura/distancias-por-mapas';

const MIRAFLORES = Ubicacion.en(-12.1191, -77.0311), CENTRO = Ubicacion.en(-12.0464, -77.0428);
let servidor: Server | undefined;
afterEach(() => { servidor?.closeAllConnections(); servidor?.close(); vi.restoreAllMocks(); });

/** Sin respuesta, deja la petición esperando. */
async function mapas(respuesta?: { estado: number; cuerpo: unknown }) {
  servidor = createServer((_req, res) => { if (respuesta) res.writeHead(respuesta.estado).end(JSON.stringify(respuesta.cuerpo)); });
  await new Promise<void>((listo) => servidor!.listen(0, listo));
  return new DistanciasPorMapas(`http://localhost:${(servidor.address() as AddressInfo).port}`, 'clave', 100);
}

// #region prueba-mapas
it('traduce los metros de la API a kilómetros', async () => {
  const distancias = await mapas({ estado: 200, cuerpo: { routes: [{ distance_meters: 3370 }] } });
  expect(await distancias.entre(MIRAFLORES, CENTRO)).toBe(3.37);
});

it.each([
  ['responde un error', { estado: 503, cuerpo: {} }],
  ['no encuentra una ruta', { estado: 200, cuerpo: { routes: [] } }],
  ['no contesta', undefined],
])('si la API %s, falla con ruido en vez de devolver cero', async (_caso, respuesta) => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  await expect((await mapas(respuesta)).entre(MIRAFLORES, CENTRO)).rejects.toThrow(DistanciaNoDisponible);
});
// #endregion prueba-mapas

it('en línea recta, de Miraflores al centro de Lima hay unos 8 km', async () => {
  expect(await new DistanciasEnLineaRecta().entre(MIRAFLORES, CENTRO)).toBeCloseTo(8.2, 0);
});
