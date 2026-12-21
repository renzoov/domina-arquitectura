import { randomUUID } from 'node:crypto';
import { setTimeout as esperar } from 'node:timers/promises';
import { describe, expect, it, vi } from 'vitest';
import { soloUna } from '../src/compartido/infraestructura/candado';
import { conectar } from '../src/compartido/infraestructura/db';
import { MemoriaLocal } from '../src/compartido/infraestructura/memoria-local';
import { escenario, prepararSistema } from './probar';

// Dos copias del servidor: la misma base y la misma memoria compartida
const memoria = new MemoriaLocal(), log = { info: vi.fn(), error: vi.fn() };
const sinBase = conectar('postgres://nadie:nadie@localhost:1/nada');
const una = prepararSistema({ memoria }), otra = prepararSistema({ memoria, log, replica: sinBase });

// #region prueba-copias
describe('dos copias', () => {
  it('quien mira su pedido en una copia ve lo que descubrió la otra', async () => {
    const e = await escenario(una), id = await e.nuevoPedido();
    await una.despachar();
    const r = await otra.app.request(`/api/seguimiento/${id}/vivo?cliente=${e.clienteId}`), lector = r.body!.pipeThrough(new TextDecoderStream()).getReader();
    const siguiente = async () => { for (;;) { const m = (await lector.read()).value?.match(/event: seguimiento\ndata: (.*)/); if (m) return JSON.parse(m[1]!); } };
    expect((await siguiente()).pasos).toHaveLength(1);
    await e.aceptar(id);
    await una.despachar();
    expect((await siguiente()).pasos).toHaveLength(2);
    await lector.cancel();
  });

  it('un plato agotado en una deja de ofrecerse en la otra', async () => {
    const e = await escenario(una), carta = async (s: typeof una) => (await (await s.pedir('GET', `/menu/restaurantes/${e.restauranteId}`)).json() as { platos: { disponible: boolean }[] }).platos[0]?.disponible;
    expect([await carta(una), await carta(otra)]).toEqual([true, true]);
    await una.pedir('PATCH', `/menu/platos/${e.platoId}`, e.restaurante, { disponible: false });
    expect(await carta(otra)).toBe(false);
  });

  it('una tarea programada la hace una sola', async () => {
    let veces = 0;
    const hacer = async () => { veces++; await esperar(50); };
    expect((await Promise.all([soloUna(una.db, 99, hacer), soloUna(otra.db, 99, hacer)])).sort()).toEqual([false, true]);
    expect(veces).toBe(1);
    expect(await soloUna(otra.db, 99, hacer)).toBe(true);                // el candado se soltó solo
  });
});
// #endregion prueba-copias

// #region prueba-una-vez
describe('pedir con la misma clave', () => {
  it('cinco veces a la vez, en las dos copias, es un pedido', async () => {
    const e = await escenario(una), clave = randomUUID();
    const cuerpo = { restauranteId: e.restauranteId, platos: [{ platoId: e.platoId, cantidad: 2 }], direccion: { calle: 'Av. Larco 123', ...e.lugar } };
    const respuestas = await Promise.all([una, otra, una, otra, una].map((s) => s.pedir('POST', '/pedidos', { ...e.cliente, 'idempotency-key': clave }, cuerpo)));
    expect(respuestas.map((r) => r.status)).toEqual([201, 201, 201, 201, 201]);
    expect(new Set(await Promise.all(respuestas.map(async (r) => (await r.json() as { pedidoId: string }).pedidoId))).size).toBe(1);
    await una.despachar();
    expect(await (await una.pedir('GET', '/pedidos', e.cliente)).json()).toHaveLength(1);
  });

  it('para pedir otra cosa es un error, y sin clave no se acepta', async () => {
    const e = await escenario(una), clave = randomUUID();
    await e.realizar({}, clave);
    expect((await e.realizar({ notas: 'sin cebolla' }, clave)).status).toBe(422);
    expect((await una.pedir('POST', '/pedidos', e.cliente, {})).status).toBe(400);
  });
});
// #endregion prueba-una-vez

it('quien pide demasiado rápido espera, y los demás no', async () => {
  const e = await escenario(una), vecino = await escenario(otra);
  const estados = await Promise.all(Array.from({ length: 12 }, async () => (await e.realizar()).status));
  expect([estados.filter((s) => s === 201).length, estados.filter((s) => s === 429).length]).toEqual([10, 2]);
  expect((await vecino.realizar()).status).toBe(201);
});

it('la carta que no cambió no se manda otra vez', async () => {
  const e = await escenario(una), ruta = `/menu/restaurantes/${e.restauranteId}`;
  const etiqueta = (await una.pedir('GET', ruta)).headers.get('etag')!;
  expect((await otra.pedir('GET', ruta, { 'if-none-match': etiqueta })).status).toBe(304);
  await una.pedir('PATCH', `/menu/platos/${e.platoId}`, e.restaurante, { precioCentavos: 1_200 });
  expect((await otra.pedir('GET', ruta, { 'if-none-match': etiqueta })).status).toBe(200);
});

// #region prueba-replica
it('quien acaba de pedir lee de la principal; los demás, de la réplica, y si no contesta, también de la principal', async () => {
  const e = await escenario(otra), pedido = await e.realizar();
  await otra.despachar();
  const marca = pedido.headers.get('set-cookie')!.split(';')[0]!, avisos = () => log.error.mock.calls.filter(([, m]) => String(m).includes('réplica')).length;
  const antes = avisos();
  expect(await (await otra.pedir('GET', '/pedidos', { ...e.cliente, cookie: marca })).json()).toHaveLength(1);
  expect(avisos()).toBe(antes);                                          // ni lo intentó
  expect(await (await otra.pedir('GET', '/pedidos', e.cliente)).json()).toHaveLength(1);
  expect(avisos()).toBe(antes + 1);
});
// #endregion prueba-replica

it('sin base está vivo, pero no listo; y al cerrar, tampoco', async () => {
  const estados = async (s: typeof una) => [(await s.app.request('/vivo')).status, (await s.app.request('/listo')).status];
  expect(await estados(una)).toEqual([200, 200]);
  expect(await estados(prepararSistema({ db: sinBase }))).toEqual([200, 503]);
  const seVa = prepararSistema();
  seVa.prepararCierre();
  expect(await estados(seVa)).toEqual([200, 503]);
});

it('las métricas agrupan por ruta, no por dirección', async () => {
  const e = await escenario(una);
  await una.pedir('GET', `/menu/restaurantes/${e.restauranteId}`);
  const texto = await (await una.app.request('/metricas')).text();
  expect(texto).toContain('ruta="/api/menu/restaurantes/:id"');
  expect(texto).not.toContain(e.restauranteId);
});
