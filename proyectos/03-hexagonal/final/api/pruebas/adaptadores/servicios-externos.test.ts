// La pasarela y los mapas contra un servidor local que se hace pasar por ellos: se prueba la traducción
// de verdad (HTTP, códigos, tiempos), sin salir a internet.
import { createServer, type IncomingMessage, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterEach, describe, expect, it } from 'vitest';
import { RepartidorDeAvisos } from '../../src/adaptadores/conducidos/avisos/repartidor-de-avisos';
import { EstimadorPorDistancia } from '../../src/adaptadores/conducidos/mapas/estimador-por-distancia';
import { EstimadorPorMapas } from '../../src/adaptadores/conducidos/mapas/estimador-por-mapas';
import { CobradorDeLaPasarela } from '../../src/adaptadores/conducidos/pagos/cobrador-de-la-pasarela';
import { Dinero } from '../../src/aplicacion/dominio/dinero';
import { PasarelaNoDisponible } from '../../src/aplicacion/dominio/errores';
import { DESTINO, unPedido } from '../constructores';
import { NotificadorEspia, RegistroQueAnota } from '../dobles';

let servidor: Server | undefined;
afterEach(() => { servidor?.closeAllConnections(); servidor?.close(); });

/** Un servicio externo de mentira. Si no hay respuesta para una petición, la deja esperando. */
async function servicio(...respuestas: { estado: number; cuerpo: unknown }[]) {
  const recibidas: IncomingMessage[] = [];
  servidor = createServer((req, res) => {
    const r = respuestas[recibidas.push(req) - 1];
    if (r) res.writeHead(r.estado, { 'content-type': 'application/json' }).end(JSON.stringify(r.cuerpo));
  });
  await new Promise<void>((listo) => servidor!.listen(0, listo));
  return { url: `http://localhost:${(servidor.address() as AddressInfo).port}`, recibidas };
}

describe('CobradorDeLaPasarela', () => {
  // #region prueba-pasarela
  it.each([
    [200, { id: 'ch_1', status: 'succeeded' }, { aprobado: true, referencia: 'ch_1' }],
    [402, { id: 'ch_2', status: 'failed', decline_code: 'insufficient_funds' }, { aprobado: false, motivo: 'fondos_insuficientes' }],
    [402, { id: 'ch_3', status: 'failed', decline_code: 'do_not_honor' }, { aprobado: false, motivo: 'rechazado' }],
  ])('traduce la respuesta %i de la pasarela', async (estado, cuerpo, esperado) => {
    const { url, recibidas } = await servicio({ estado, cuerpo });
    const cobrador = new CobradorDeLaPasarela(url, 'clave', new RegistroQueAnota());
    expect(await cobrador.cobrar('p-1', Dinero.centavos(2450))).toEqual(esperado);
    expect(recibidas[0]!.headers['idempotency-key']).toBe('p-1');
  });

  it('si no contesta a tiempo, no dice que se rechazó', async () => {
    const { url } = await servicio();
    const cobrador = new CobradorDeLaPasarela(url, 'clave', new RegistroQueAnota(), 100);
    await expect(cobrador.cobrar('p-1', Dinero.centavos(2450))).rejects.toThrow(PasarelaNoDisponible);
  });
  // #endregion prueba-pasarela
});

describe('EstimadorPorMapas', () => {
  const ruta = { estado: 200, cuerpo: { routes: [{ duration_seconds: 720 }] } };

  it('reintenta una vez y traduce los segundos a minutos', async () => {
    const { url } = await servicio({ estado: 503, cuerpo: {} }, ruta);
    const registro = new RegistroQueAnota();
    expect(await new EstimadorPorMapas(url, 'k', registro).estimar(DESTINO, DESTINO)).toEqual({ minutos: 12, aproximado: false });
    expect(registro.errores).toHaveLength(1);
  });

  it('si el servicio está caído, responde con el respaldo y deja registro', async () => {
    const { url } = await servicio({ estado: 503, cuerpo: {} }, { estado: 503, cuerpo: {} });
    const registro = new RegistroQueAnota();
    expect(await new EstimadorPorMapas(url, 'k', registro).estimar(DESTINO, DESTINO)).toEqual({ minutos: 15, aproximado: true });
    expect(registro.errores).toHaveLength(2);
  });
});

it('EstimadorPorDistancia: más lejos tarda más, y siempre es aproximado', async () => {
  const cerca = await new EstimadorPorDistancia().estimar(DESTINO, { latitud: -12.12, longitud: -77.03 });
  const lejos = await new EstimadorPorDistancia().estimar(DESTINO, { latitud: -12.05, longitud: -77.03 });
  expect(lejos.minutos).toBeGreaterThan(cerca.minutos);
  expect(cerca.aproximado).toBe(true);
});

it('RepartidorDeAvisos: un canal caído no detiene a los demás, y queda registrado', async () => {
  const caido = { avisarNuevoPedido: () => Promise.reject(new Error('SMTP caído')), avisarCancelacion: async () => {} };
  const bueno = new NotificadorEspia();
  const registro = new RegistroQueAnota();
  await new RepartidorDeAvisos([caido, bueno], registro).avisarNuevoPedido(unPedido({ id: 'p-7' }));
  expect(bueno.nuevos).toEqual(['p-7']);
  expect(registro.errores).toMatchObject([{ pedido: 'p-7' }]);
});
