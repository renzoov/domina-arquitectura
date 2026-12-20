import { randomUUID } from 'node:crypto';
import { eq } from 'drizzle-orm';
import request from 'supertest';
import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { crearApp } from '../../src/app';
import { reloj } from '../../src/compartido/reloj';
import { db, pool } from '../../src/datos/conexion';
import { pedidos } from '../../src/datos/esquema';
import { LA_ESQUINA, PLATOS, POLLERIA } from '../../src/datos/semilla';
import { hora } from '../ayudas';

const app = crearApp();
const PIZZA = PLATOS.find((p) => p.restauranteId === LA_ESQUINA)!;

// Cada prueba usa un cliente nuevo: así no hay que vaciar tablas ni se pisan entre ellas.
let ana: string;
beforeEach(() => {
  ana = randomUUID();
  vi.spyOn(reloj, 'ahora').mockReturnValue(hora('13:00'));
});
afterEach(() => { vi.restoreAllMocks(); });
afterAll(() => pool.end());

const pedir = (cantidad: number, cliente = ana) =>
  request(app).post('/pedidos').set('x-cliente-id', cliente)
    .send({ restauranteId: LA_ESQUINA, platos: [{ platoId: PIZZA.id, cantidad }] });

describe('POST /pedidos', () => {
  // #region prueba-integracion
  it('crea el pedido y responde 201', async () => {
    const r = await pedir(2);
    expect(r.status).toBe(201);
    expect(r.body).toMatchObject({ estado: 'pendiente', total: 2 * PIZZA.precio });
  });
  // #endregion prueba-integracion

  it('ignora un precio enviado por el cliente: manda el del menú', async () => {
    const r = await request(app).post('/pedidos').set('x-cliente-id', ana)
      .send({ restauranteId: LA_ESQUINA, platos: [{ platoId: PIZZA.id, cantidad: 2, precio: 1 }] });
    expect(r.body.total).toBe(2 * PIZZA.precio);
  });

  it('responde 400 si la forma está mal', async () => {
    expect((await pedir(-1)).status).toBe(400);
  });

  it('responde 422 con un mensaje para el cliente si una regla falla', async () => {
    const r = await pedir(1);
    expect(r.status).toBe(422);
    expect(r.body.mensaje).toContain('Faltan US$');
  });

  it('responde 404 si el restaurante no existe y 401 si falta el cliente', async () => {
    const cuerpo = { restauranteId: randomUUID(), platos: [{ platoId: PIZZA.id, cantidad: 2 }] };
    expect((await request(app).post('/pedidos').set('x-cliente-id', ana).send(cuerpo)).status).toBe(404);
    expect((await request(app).post('/pedidos').send(cuerpo)).status).toBe(401);
  });
});

describe('ver, cancelar y listar', () => {
  it('cancela un pedido pendiente', async () => {
    const { body } = await pedir(2);
    const r = await request(app).post(`/pedidos/${body.id}/cancelar`).set('x-cliente-id', ana);
    expect(r.status).toBe(200);
    expect(r.body.estado).toBe('cancelado');
  });

  it('no cancela un pedido en cocina', async () => {
    const { body } = await pedir(2);
    await db.update(pedidos).set({ estado: 'en_cocina' }).where(eq(pedidos.id, body.id));
    const r = await request(app).post(`/pedidos/${body.id}/cancelar`).set('x-cliente-id', ana);
    expect(r.status).toBe(422);
    expect(r.body.mensaje).toBe('El pedido ya está en cocina y no se puede cancelar.');
  });

  it('un pedido ajeno responde 404', async () => {
    const { body } = await pedir(2);
    expect((await request(app).get(`/pedidos/${body.id}`).set('x-cliente-id', randomUUID())).status).toBe(404);
  });

  it('lista solo los del cliente, del más nuevo al más viejo', async () => {
    const primero = (await pedir(2)).body.id;
    const segundo = (await pedir(3)).body.id;
    await pedir(2, randomUUID());
    const r = await request(app).get('/pedidos').set('x-cliente-id', ana);
    expect(r.body.map((p: { id: string }) => p.id)).toEqual([segundo, primero]);
  });
});

describe('restaurantes', () => {
  it('lista los restaurantes y devuelve el menú de uno', async () => {
    const lista = await request(app).get('/restaurantes');
    expect(lista.body.map((r: { id: string }) => r.id)).toEqual(expect.arrayContaining([POLLERIA, LA_ESQUINA]));
    const uno = await request(app).get(`/restaurantes/${LA_ESQUINA}`);
    expect(uno.body.menu).toHaveLength(2);
  });
});
