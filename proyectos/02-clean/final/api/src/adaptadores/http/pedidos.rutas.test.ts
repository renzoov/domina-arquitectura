import { randomUUID } from 'node:crypto';
import type { RequestHandler } from 'express';
import request from 'supertest';
import { expect, it } from 'vitest';
import { unPedido } from '../../../pruebas/constructores';
import { casosConPuertosEnMemoria } from '../../../pruebas/dobles/casos-en-memoria';
import { RepositorioDePedidosEnMemoria } from '../../../pruebas/dobles/repositorio-de-pedidos-en-memoria';
import { rutasDePedidos } from './pedidos.rutas';
import { crearServidor } from './servidor';

const usuarioDePrueba = (id: string): RequestHandler => (req, _res, next) => { req.usuario = { id }; next(); };

// #region prueba-rutas
const id = randomUUID();
const repo = new RepositorioDePedidosEnMemoria([unPedido({ id, estado: 'en_cocina', clienteId: 'c-1' })]);
const app = crearServidor([rutasDePedidos(casosConPuertosEnMemoria({ pedidos: repo }))], usuarioDePrueba('c-1'));

it('responde 409 si no se puede cancelar', async () => {
  const res = await request(app).delete(`/api/pedidos/${id}`);
  expect(res.status).toBe(409);
  expect(res.body.error).toBe('no_se_puede_cancelar');
});

it('responde 400 si el pedido viene sin platos', async () => {
  const res = await request(app).post('/api/pedidos').send({ restauranteId: randomUUID(), platos: [] });
  expect(res.status).toBe(400);
});
// #endregion prueba-rutas

it('responde 404 al pedido de otro cliente, como si no existiera', async () => {
  const otro = crearServidor([rutasDePedidos(casosConPuertosEnMemoria({ pedidos: repo }))], usuarioDePrueba('c-2'));
  const res = await request(otro).get(`/api/pedidos/${id}`);
  expect(res.status).toBe(404);
  expect(res.body.error).toBe('pedido_no_encontrado');
});

it('responde 400 si el id no es un uuid', async () => {
  expect((await request(app).get('/api/pedidos/p-1')).status).toBe(400);
});
