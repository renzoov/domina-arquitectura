import { randomUUID } from 'node:crypto';
import { eq, sql } from 'drizzle-orm';
import { describe, expect, it } from 'vitest';
import { eventos } from '@pedidos/plataforma/registro';
import { inbox, outbox, sagas } from '../../monolito/src/modulos/pedidos/interno/infraestructura/esquema';
import { PagosNoDisponible } from '../../monolito/src/modulos/pedidos/interno/puertos/cobrador';
import { escenario, prepararSistema } from './probar';

let ahora = new Date('2026-12-14T18:00Z');
const sistema = prepararSistema({ reloj: { ahora: () => ahora } });
const sinPagos = prepararSistema({ cobrador: { cobrar: async () => { throw new PagosNoDisponible(); } } });
const { app, db, pedir, despachar, pasarela, correos } = sistema;
const pasoDe = async (id: string) => (await db.select().from(sagas).where(eq(sagas.pedidoId, id)))[0]?.paso;
const mensajesDe = async (id: string) => (await db.select().from(eventos).where(sql`${eventos.evento}->>'pedidoId' = ${id}`).orderBy(eventos.numero)).map((f) => f.evento.tipo);
const comanda = async (e: Awaited<ReturnType<typeof escenario>>) => (await e.pantalla())[0]!.comandaId;

/** Aceptado, pagado y con la comanda en la pantalla de la cocina. */
async function enMarcha() {
  const e = await escenario(sistema), id = await e.nuevoPedido();
  await e.aceptar(id);
  await e.pagar(id);
  return { e, id };
}
const cancelar = (id: string, cliente: Record<string, string>) => pedir('DELETE', `/pedidos/${id}`, cliente);

// #region prueba-cancelar
describe('cancelar un pedido pagado', () => {
  it('primero se anula la comanda, después se devuelve el dinero', async () => {
    const { e, id } = await enMarcha();
    await cancelar(id, e.cliente);
    await cancelar(id, e.cliente);                                       // pulsó dos veces
    await despachar();
    expect((await mensajesDe(id)).slice(-7)).toEqual(['CancelacionPedida', 'AnularComanda', 'ComandaDescartada', 'ComandaAnulada', 'PedidoCancelado', 'Reembolsar', 'ReembolsoHecho']);
    expect(await e.ver(id)).toMatchObject({ cierre: 'cancelado', pago: 'devuelto' });
    expect([await pasoDe(id), e.reembolsado(id), await e.pantalla()]).toEqual(['cancelada', [2_200], []]);
  });

  it('si la cocina ya empezó, el pedido sigue y no se devuelve nada', async () => {
    const { e, id } = await enMarcha();
    // La cocina empieza y el cliente cancela antes de que Pedidos se entere
    await pedir('POST', `/cocina/comandas/${await comanda(e)}/aceptar`, e.restaurante);
    await pedir('POST', `/cocina/comandas/${await comanda(e)}/iniciar`, e.restaurante);
    expect((await cancelar(id, e.cliente)).status).toBe(204);
    await despachar();
    expect(await e.ver(id)).toMatchObject({ cierre: null, cancelando: false, pago: 'pagado', sePuedeCancelar: false });
    expect([await pasoDe(id), e.reembolsado(id)]).toEqual(['preparando', []]);
    expect(correos.filter((c) => c.clienteId === e.clienteId).at(-1)?.texto).toBe('La cocina ya había empezado: tu pedido sigue en marcha');
    await e.cocinar(await comanda(e), 'lista');
    await pedir('POST', `/reparto/mias/${id}/completar`, e.repartidor, {});
    await despachar();
    expect(await pasoDe(id)).toBe('terminada');
  });
});
// #endregion prueba-cancelar

it('si el restaurante rechaza uno pagado, se devuelve', async () => {
  const e = await escenario(sistema), id = await e.nuevoPedido();
  await e.pagar(id);
  await pedir('POST', `/pedidos/${id}/rechazar`, e.restaurante, { motivo: 'cerrado' });
  await despachar();
  expect(await e.ver(id)).toMatchObject({ cierre: 'rechazado', pago: 'devuelto' });
});

// #region prueba-repetidos
it('todo lo que ya se atendió llega otra vez, y no cambia nada', async () => {
  const { e, id } = await enMarcha();
  await cancelar(id, e.cliente);
  await despachar();
  const antes = [await e.ver(id), await mensajesDe(id)];
  for (const modulo of ['pedidos', 'cocina']) await db.execute(`update ${modulo}.outbox set publicado_en = null where mensaje->>'pedidoId' = '${id}'`);
  await despachar();
  expect([await e.ver(id), await mensajesDe(id), e.reembolsado(id)]).toEqual([...antes, [2_200]]);
});
// #endregion prueba-repetidos

// #region prueba-tiempos
describe('cuando nadie contesta', () => {
  it('si no se paga en quince minutos, el pedido se cancela', async () => {
    const e = await escenario(sistema), id = await e.nuevoPedido();
    await despachar();
    ahora = new Date(ahora.getTime() + 16 * 60_000);
    await sistema.revisarTiempos();
    await despachar();
    expect(await e.ver(id)).toMatchObject({ cierre: 'cancelado', pago: 'sin_pagar' });
    expect(await pasoDe(id)).toBe('cancelada');
  });

  it('si el comando se pierde, se pide otra vez; y anular dos veces no es un error', async () => {
    const { e, id } = await enMarcha();
    await cancelar(id, e.cliente);
    await db.execute(`insert into cocina.inbox (consumidor, mensaje_id) select 'comandas', 'pedidos:' || n from generate_series((select max(id) from pedidos.outbox), (select max(id) + 3 from pedidos.outbox)) n`);
    await despachar();                                                   // la cocina no llegó a verlo
    expect(await pasoDe(id)).toBe('anulando');
    ahora = new Date(ahora.getTime() + 2 * 60_000);
    await db.execute(`delete from cocina.inbox where mensaje_id > 'pedidos:' and mensaje_id in (select 'pedidos:' || n from generate_series((select max(id) + 1 from pedidos.outbox), (select max(id) + 5 from pedidos.outbox)) n)`);
    await sistema.revisarTiempos();
    await despachar();
    expect([await pasoDe(id), e.reembolsado(id)]).toEqual(['cancelada', [2_200]]);
  });
});
// #endregion prueba-tiempos

it('un reembolso de un pago antiguo, sin pedido, no abre una saga', async () => {
  const pedidoId = randomUUID();
  await db.insert(outbox).values({ mensaje: { tipo: 'ReembolsoHecho', version: 1, pedidoId, reembolsoId: 'x', montoCentavos: 100, ocurrioEn: ahora.toISOString() } });
  await despachar();
  expect(await pasoDe(pedidoId)).toBeUndefined();
});

it('un reembolso que la tarjeta no acepta queda a la vista de soporte', async () => {
  const { e, id } = await enMarcha();
  pasarela.rechazaReembolsos = true;
  await cancelar(id, e.cliente);
  await despachar();
  pasarela.rechazaReembolsos = false;
  const abiertos = await (await pedir('GET', '/pedidos/procesos', { 'x-agente': 'Ana' })).json();
  expect(abiertos).toContainEqual(expect.objectContaining({ pedidoId: id, paso: 'atascada' }));
  expect(await e.ver(id)).toMatchObject({ cierre: 'cancelado', pago: 'por_devolver' });        // la verdad, no «ya te lo devolvimos»
});

it('cada mensaje recuerda cuál lo provocó', async () => {
  const { e, id } = await enMarcha();
  await cancelar(id, e.cliente);
  await despachar();
  const filas = await db.select().from(eventos).where(sql`${eventos.evento}->>'pedidoId' = ${id}`);
  const causaDe = (tipo: string) => { const f = filas.find((x) => x.evento.tipo === tipo); return filas.find((x) => x.origen === f?.causa)?.evento.tipo; };
  expect(['AnularComanda', 'ComandaAnulada', 'Reembolsar', 'ReembolsoHecho'].map(causaDe)).toEqual(['CancelacionPedida', 'AnularComanda', 'ComandaAnulada', 'Reembolsar']);
});

it('el cliente recibe en vivo su pedido completo, y nadie más', async () => {
  const e = await escenario(sistema), otro = await escenario(sistema), id = await e.nuevoPedido();
  await despachar();
  expect((await app.request(`/api/seguimiento/${id}/vivo?cliente=${otro.clienteId}`)).status).toBe(404);
  const corte = new AbortController();
  const r = await app.request(`/api/seguimiento/${id}/vivo?cliente=${e.clienteId}`, { signal: corte.signal });
  const lector = r.body!.pipeThrough(new TextDecoderStream()).getReader();
  const siguiente = async () => { for (;;) { const { value } = await lector.read(); const m = value?.match(/event: seguimiento\ndata: (.*)/); if (m) return JSON.parse(m[1]!); } };
  expect(await siguiente()).toMatchObject({ version: 1, pasos: [{ nombre: 'recibido' }] });
  await e.aceptar(id);
  await despachar();
  expect(await siguiente()).toMatchObject({ version: 2, pasos: [{ nombre: 'recibido' }, { nombre: 'aceptado' }] });
  await lector.cancel();
  corte.abort();
});

it('la primera señal de que el relé se detuvo es cuánto espera el mensaje más antiguo', async () => {
  const salud = async () => (await (await app.request('/salud')).json() as { esperandoDesde: string | null }).esperandoDesde;
  await despachar();
  expect(await salud()).toBeNull();
  await (await escenario(sistema)).nuevoPedido();
  expect(await salud()).not.toBeNull();
  expect(await db.$count(inbox)).toBeGreaterThan(0);
});

// #region prueba-pagos-caido
describe('cuando un servicio está apagado', () => {
  it('sin Pagos se puede pedir igual, y se dice la verdad al pagar', async () => {
    const e = await escenario(sinPagos), id = await e.nuevoPedido();
    const r = await sinPagos.pedir('POST', `/pedidos/${id}/pagar`, e.cliente);
    expect([r.status, (await r.json() as { mensaje: string }).mensaje]).toEqual([503, 'No pudimos iniciar el pago. Tu pedido está guardado: inténtalo de nuevo en un momento']);
  });

  it('soporte ve lo que sabe cada uno, en una sola pregunta', async () => {
    const { e, id } = await enMarcha();
    const ver = async () => await (await pedir('GET', `/soporte/pedidos/${id}`, { 'x-agente': 'Ana' })).json();
    expect(await ver()).toMatchObject({ pedido: { pago: 'pagado' }, pago: { datos: { estado: 'capturado', saldoCentavos: 2_200 } }, entrega: { disponible: true, datos: null } });
    await e.cocinar(await comanda(e), 'aceptar', 'iniciar', 'lista');
    expect(await ver()).toMatchObject({ entrega: { datos: { repartidor: 'Rosa', completadaEn: null } } });
  });
});
// #endregion prueba-pagos-caido
