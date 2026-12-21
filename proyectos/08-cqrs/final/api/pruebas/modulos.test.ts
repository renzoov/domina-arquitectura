import { randomUUID } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { escenario, prepararSistema } from './probar';

const sistema = prepararSistema();
const { db, app, pedir, despachar, pasarela, webhook } = sistema;

describe('pagos', () => {
  it('pulsar «pagar» dos veces cobra una', async () => {
    const e = await escenario(sistema);
    const id = await e.nuevoPedido();
    const intentos = await Promise.all([1, 2].map(async () => (await (await pedir('POST', `/pedidos/${id}/pagar`, e.cliente)).json() as { intentoId: string }).intentoId));
    expect(new Set(intentos).size).toBe(1);
    expect(new Set(pasarela.cobros.filter((c) => c.intentoId === intentos[0]).map((c) => c.intentoId)).size).toBe(1);
  });
  it('el webhook no le cree a cualquiera', async () => {
    const r = await webhook(JSON.stringify({ reference: randomUUID(), status: 'approved' }), 'firma-inventada');
    expect(r.status).toBe(401);
  });
});

describe('pedidos', () => {
  it('el mismo cupón en dos pedidos a la vez: uno entra, el otro se entera', async () => {
    const e = await escenario(sistema), cupon = await e.cupon();
    const estados = (await Promise.all([1, 2].map(() => e.realizar({ cupon })))).map((r) => r.status).sort();
    expect(estados).toEqual([201, 422]);
  });
  it('al cancelar, el cupón se recupera', async () => {
    const e = await escenario(sistema), cupon = await e.cupon();
    const { pedidoId, totalCentavos } = await (await e.realizar({ cupon })).json() as { pedidoId: string; totalCentavos: number };
    expect(totalCentavos).toBe(1_700);
    expect((await e.realizar({ cupon })).status).toBe(422);
    await pedir('DELETE', `/pedidos/${pedidoId}`, e.cliente);
    expect((await e.realizar({ cupon })).status).toBe(201);
  });
  it('cada quien ve y toca solo lo suyo', async () => {
    const e = await escenario(sistema), otro = await escenario(sistema);
    const id = await e.nuevoPedido();
    expect((await pedir('GET', `/seguimiento/${id}`, otro.cliente)).status).toBe(404);
    expect((await pedir('POST', `/pedidos/${id}/pagar`, otro.cliente)).status).toBe(404);
    expect((await pedir('POST', `/pedidos/${id}/aceptar`, otro.restaurante, { minutos: 40 })).status).toBe(404);
    expect((await pedir('PATCH', `/menu/platos/${e.platoId}`, otro.restaurante, { precioCentavos: 1 })).status).toBe(404);
    expect((await pedir('GET', `/seguimiento/${id}`)).status).toBe(401);
  });
});

describe('menú', () => {
  it('el precio nuevo no cambia los pedidos de antes', async () => {
    const e = await escenario(sistema);
    const id = await e.nuevoPedido();
    await despachar();
    expect((await pedir('PATCH', `/menu/platos/${e.platoId}`, e.restaurante, { precioCentavos: 1_500 })).status).toBe(200);
    expect(await e.ver(id)).toMatchObject({ totalCentavos: 2_200 });
    expect((await e.realizar({ subtotalVistoCentavos: 2_000 })).status).toBe(409);
    expect((await pedir('PATCH', `/menu/platos/${e.platoId}`, e.restaurante, { precioCentavos: 0 })).status).toBe(400);
  });
});

describe('cocina', () => {
  it('dos cocineros tocan «empezar» a la vez: uno la toma, el otro se entera', async () => {
    const e = await escenario(sistema);
    const id = await e.nuevoPedido();
    await e.aceptar(id);
    await e.pagar(id);
    const { comandaId } = (await e.pantalla())[0]!;
    await e.cocinar(comandaId, 'aceptar');
    const respuestas = await Promise.all([1, 2].map(() => pedir('POST', `/cocina/comandas/${comandaId}/iniciar`, e.restaurante)));
    expect(respuestas.map((r) => r.status).sort()).toEqual([204, 409]);
    const otro = await escenario(sistema);
    expect((await pedir('POST', `/cocina/comandas/${comandaId}/lista`, otro.restaurante)).status).toBe(404);
  });
});

it('sin repartidores libres la entrega espera, y se asigna al liberarse uno', async () => {
  const e = await escenario(sistema, { conRepartidor: false });
  const id = await e.nuevoPedido();
  await e.pagar(id);
  await e.aceptar(id);
  await despachar();
  await e.cocinar((await e.pantalla())[0]!.comandaId, 'aceptar', 'iniciar', 'lista');
  expect(await (await pedir('GET', '/reparto/entregas', e.restaurante)).json()).toMatchObject([{ pedidoId: id, repartidor: null }]);
  await db.execute(`insert into reparto.repartidores (id, nombre, latitud, longitud) values ('${randomUUID()}', 'Manuel', 0, 0)`);
  await sistema.asignarPendientes();
  await despachar();
  expect(await e.ver(id)).toMatchObject({ repartidor: 'Manuel' });
});

// #region prueba-en-vivo
it('el panel recibe en vivo lo de su restaurante, y nada más', async () => {
  const e = await escenario(sistema), otro = await escenario(sistema);
  const corte = new AbortController();
  const r = await app.request(`/api/panel/eventos?restaurante=${e.restauranteId}`, { signal: corte.signal });
  const lector = r.body!.pipeThrough(new TextDecoderStream()).getReader();
  expect((await lector.read()).value).toContain('event: latido');

  await otro.nuevoPedido();
  const id = await e.nuevoPedido();
  await despachar();
  const { value } = await lector.read();
  expect(value).toContain(JSON.stringify({ tipo: 'PedidoRealizado', pedidoId: id }));
  await lector.cancel();
  corte.abort();
});
// #endregion prueba-en-vivo

// #region prueba-esquemas
it('ninguna clave foránea cruza de un esquema a otro', async () => {
  const { rows } = await db.execute(`
    select conrelid::regclass::text as tabla, confrelid::regclass::text as apunta_a
    from pg_constraint join pg_class a on a.oid = conrelid join pg_class b on b.oid = confrelid
    where contype = 'f' and a.relnamespace <> b.relnamespace`);
  expect(rows).toEqual([]);
});
// #endregion prueba-esquemas
