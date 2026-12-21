import { randomUUID } from 'node:crypto';
import { and, eq } from 'drizzle-orm';
import { describe, expect, it } from 'vitest';
import { ConflictoDeConcurrencia } from '../src/compartido/dominio/error-de-dominio';
import { PedidoId } from '../src/compartido/dominio/ids';
import { outbox } from '../src/compartido/infraestructura/esquema';
import { usosDeCupon } from '../src/contextos/pedidos/infraestructura/esquema';
import { RepositorioDePedidosDrizzle } from '../src/contextos/pedidos/infraestructura/repositorio-de-pedidos-drizzle';
import { DIRECCION, escenario, prepararSistema } from './probar';

const sistema = prepararSistema();
const { db, pedir, publicar, avisos, enLaPasarela } = sistema;

// #region prueba-recorrido
describe('un pedido cruza los contextos', () => {
  it('realizado → aceptado → cobrado → en cocina → entregado', async () => {
    const e = await escenario(sistema);
    const id = await e.realizar();
    await publicar();
    expect(avisos).toContainEqual({ a: { restaurante: e.restauranteId }, mensaje: 'Tienes un pedido nuevo por responder' });

    expect((await pedir('POST', `/mi-restaurante/pedidos/${id}/aceptar`, e.restaurante)).status).toBe(204);
    await publicar();
    expect(await e.ver(id)).toMatchObject({ estado: 'aceptado', pagado: true, totalCentavos: 2_200 });

    const [comanda] = await e.comandas();
    expect(comanda).toMatchObject({ estado: 'por_preparar', platos: [{ nombre: 'Pizza', cantidad: 2 }] });
    await pedir('POST', `/mi-restaurante/comandas/${comanda!.id}/empezar`, e.restaurante);
    await publicar();
    expect((await e.ver(id)).estado).toBe('en_cocina');
    expect(await (await pedir('DELETE', `/pedidos/${id}`, e.cliente)).json()).toMatchObject({ error: 'no_se_puede_cancelar' });

    await pedir('POST', `/mi-restaurante/comandas/${comanda!.id}/lista`, e.restaurante);
    await publicar();
    expect((await e.ver(id)).estado).toBe('entregado');
  });

  it('cancelar uno pagado: se reembolsa una vez, se avisa y la cocina lo descarta', async () => {
    const e = await escenario(sistema);
    const id = await e.realizar();
    await pedir('POST', `/mi-restaurante/pedidos/${id}/aceptar`, e.restaurante);
    await publicar();
    expect((await pedir('DELETE', `/pedidos/${id}`, e.cliente)).status).toBe(204);
    await publicar();
    await db.update(outbox).set({ publicadoEn: null }).where(eq(outbox.tipo, 'PedidoCancelado'));     // el publicador se cayó antes de marcarlo
    await publicar();
    expect(enLaPasarela.filter((x) => x.includes(id))).toEqual([`cobro ${id} 2200`, `reembolso ${id} 2200`]);
    expect(avisos).toContainEqual({ a: { restaurante: e.restauranteId }, mensaje: 'Se canceló un pedido que habías aceptado' });
    expect(await e.comandas()).toEqual([]);
  });
});
// #endregion prueba-recorrido

it('si se cancela antes de que llegue el pago, el pago tardío se devuelve', async () => {
  const e = await escenario(sistema);
  const id = await e.realizar();
  await pedir('POST', `/mi-restaurante/pedidos/${id}/aceptar`, e.restaurante);
  await pedir('DELETE', `/pedidos/${id}`, e.cliente);       // antes de repartir PedidoAceptado
  await publicar();
  expect(enLaPasarela.filter((x) => x.includes(id))).toEqual([`cobro ${id} 2200`, `reembolso ${id} 2200`]);
});

it('si no se puede cobrar, el pedido se cancela', async () => {
  const e = await escenario(sistema);
  const id = await e.realizar(20);
  await pedir('POST', `/mi-restaurante/pedidos/${id}/aceptar`, e.restaurante);
  await publicar();
  expect(await e.ver(id)).toMatchObject({ estado: 'aceptado', pagado: true });     // US$ 200.00 justo, todavía pasa
  const caro = await escenario(sistema);
  const { platoId: otro } = caro;
  await pedir('PATCH', `/mi-restaurante/platos/${otro}`, caro.restaurante, { precioCentavos: 1_100 });
  const id2 = await caro.realizar(20);
  await pedir('POST', `/mi-restaurante/pedidos/${id2}/aceptar`, caro.restaurante);
  await publicar();
  expect(await caro.ver(id2)).toMatchObject({ estado: 'cancelado', pagado: false });
});

describe('cupones', () => {
  const aplicar = (id: string, quien: Record<string, string>, codigo: string) => pedir('POST', `/pedidos/${id}/cupon`, quien, { codigo });

  // #region prueba-cupon-doble
  it('el mismo cupón en dos pedidos a la vez: los dos lo ven libre, solo uno se lo queda', async () => {
    const e = await escenario(sistema), codigo = await e.cupon();
    const ids = [await e.realizar(), await e.realizar()];
    const estados = await Promise.all(ids.map(async (id) => (await aplicar(id, e.cliente, codigo)).status));
    expect(estados).toEqual([200, 200]);

    await publicar();
    const totales = (await Promise.all(ids.map(e.ver))).map((p) => p.totalCentavos).sort();
    expect(totales).toEqual([1_700, 2_200]);
  });
  // #endregion prueba-cupon-doble

  it('se recupera al cancelar', async () => {
    const e = await escenario(sistema), codigo = await e.cupon();
    const uno = await e.realizar(), dos = await e.realizar();
    await aplicar(uno, e.cliente, codigo);
    await publicar();
    expect(await (await aplicar(dos, e.cliente, codigo)).json()).toEqual({ error: 'cupon_rechazado', mensaje: 'Ya usaste este cupón' });
    await pedir('DELETE', `/pedidos/${uno}`, e.cliente);
    await publicar();
    expect((await aplicar(dos, e.cliente, codigo)).status).toBe(200);
    await publicar();
    expect(await db.select().from(usosDeCupon).where(and(eq(usosDeCupon.codigo, codigo)))).toHaveLength(1);
  });
});

// #region prueba-concurrencia
it('dos personas leen el mismo pedido y lo cambian: la segunda se entera', async () => {
  const e = await escenario(sistema), repositorio = new RepositorioDePedidosDrizzle(db);
  const id = PedidoId.desde(await e.realizar());
  const [delCliente, delRestaurante] = await Promise.all([repositorio.obtener(id), repositorio.obtener(id)]);
  delCliente.cancelar('me arrepentí', new Date());
  await repositorio.guardar(delCliente);
  delRestaurante.aceptar(new Date());
  await expect(repositorio.guardar(delRestaurante)).rejects.toThrow(ConflictoDeConcurrencia);
  expect((await e.ver(id)).estado).toBe('cancelado');
  expect(await db.select().from(outbox).where(eq(outbox.tipo, 'PedidoAceptado')).then((f) => f.filter((x) => JSON.stringify(x.datos).includes(id)))).toEqual([]);
});
// #endregion prueba-concurrencia

it('cada quien ve y toca solo lo suyo', async () => {
  const e = await escenario(sistema), otro = await escenario(sistema);
  const id = await e.realizar();
  expect((await pedir('GET', `/pedidos/${id}`, otro.cliente)).status).toBe(404);
  expect((await pedir('DELETE', `/pedidos/${id}`, otro.cliente)).status).toBe(404);
  expect((await pedir('POST', `/mi-restaurante/pedidos/${id}/aceptar`, otro.restaurante)).status).toBe(404);
  expect((await pedir('PATCH', `/mi-restaurante/platos/${e.platoId}`, otro.restaurante, { precioCentavos: 1 })).status).toBe(404);
});

it('rechaza lo que no se puede, con su código', async () => {
  const e = await escenario(sistema);
  const realizar = async (cambios: object, quien: Record<string, string> = e.cliente) => {
    const r = await pedir('POST', '/pedidos', quien, { restauranteId: e.restauranteId, platos: [{ platoId: e.platoId, cantidad: 2 }], direccion: DIRECCION, ...cambios });
    return [r.status, (await r.json() as { error: string }).error];
  };
  expect(await realizar({ platos: [{ platoId: e.platoId, cantidad: 1 }] })).toEqual([422, 'no_llega_al_minimo']);
  expect(await realizar({ platos: [{ platoId: randomUUID(), cantidad: 2 }] })).toEqual([422, 'plato_no_disponible']);
  expect(await realizar({ direccion: { ...DIRECCION, calle: ' ' } })).toEqual([422, 'direccion_invalida']);
  expect(await realizar({ restauranteId: randomUUID() })).toEqual([404, 'restaurante_no_encontrado']);
  expect(await realizar({ platos: [] })).toEqual([400, 'datos_invalidos']);
  expect(await realizar({}, {})).toEqual([401, 'sin_identificar']);
});
