import { Hono } from 'hono';
import { sign } from 'hono/jwt';
import { expect, it } from 'vitest';
import { presentarse, soloPara } from './identidad';

// #region prueba-identidad
const app = new Hono().use(soloPara('pagos', 'clave-de-pagos', ['pedidos'])).get('/', (c) => c.text('ok'));
const con = async (pase: string) => (await app.request('/', { headers: { authorization: `Bearer ${pase}` } })).status;

it('entra quien tiene un pase para este servicio y está en la lista', async () => {
  expect(await con(await presentarse('pedidos', 'pagos', 'clave-de-pagos'))).toBe(200);
  expect(await con(await presentarse('reparto', 'pagos', 'clave-de-pagos'))).toBe(403);
});

it('no entra con un pase inventado, vencido o hecho para otro', async () => {
  expect(await con('')).toBe(401);
  expect(await con(await presentarse('pedidos', 'pagos', 'otra-clave'))).toBe(401);
  expect(await con(await presentarse('pedidos', 'reparto', 'clave-de-pagos'))).toBe(401);
  expect(await con(await sign({ iss: 'pedidos', aud: 'pagos', exp: 1 }, 'clave-de-pagos', 'HS256'))).toBe(401);
});
// #endregion prueba-identidad
