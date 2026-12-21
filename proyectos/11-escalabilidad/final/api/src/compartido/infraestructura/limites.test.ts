import { Hono } from 'hono';
import { expect, it } from 'vitest';
import { limitarEnCurso, limitarPorCliente } from './limites';
import { MemoriaLocal } from './memoria-local';

// #region prueba-limites
it('después de la ráfaga, cada cliente avanza al ritmo de sus fichas, aunque le contesten copias distintas', async () => {
  let ahora = 0;
  const memoria = new MemoriaLocal(() => ahora);
  const copias = [1, 2].map(() => new Hono().post('/', limitarPorCliente(memoria, { capacidad: 3, porSegundo: 1 }), (c) => c.text('ok')));
  const pedir = async (quien: string, copia = 0) => (await copias[copia]!.request('/', { method: 'POST', headers: { 'x-cliente-id': quien } })).status;
  expect([await pedir('ana', 0), await pedir('ana', 1), await pedir('ana', 0), await pedir('ana', 1)]).toEqual([200, 200, 200, 429]);
  expect(await pedir('luis')).toBe(200);
  ahora += 1_000;
  expect([await pedir('ana'), await pedir('ana')]).toEqual([200, 429]);
});

it('si no se puede llevar la cuenta, se atiende', async () => {
  const sinValkey = Object.assign(new MemoriaLocal(), { gastarFicha: async () => { throw new Error('caída'); } });
  const app = new Hono().post('/', limitarPorCliente(sinValkey), (c) => c.text('ok'));
  expect((await app.request('/', { method: 'POST' })).status).toBe(200);
});

it('con todos los lugares ocupados, contesta que no enseguida; y al liberarse uno, vuelve a atender', async () => {
  let terminar = () => {};
  const app = new Hono().use(limitarEnCurso(1, ['/webhook'])).get('/lenta', async (c) => { await new Promise<void>((r) => { terminar = r; }); return c.text('ok'); })
    .get('/', (c) => c.text('ok')).get('/webhook', (c) => c.text('ok'));
  const lenta = app.request('/lenta');
  const no = await app.request('/');
  expect([no.status, no.headers.get('retry-after'), (await app.request('/webhook')).status]).toEqual([503, '2', 200]);
  terminar();
  await lenta;
  expect((await app.request('/')).status).toBe(200);
});
// #endregion prueba-limites
