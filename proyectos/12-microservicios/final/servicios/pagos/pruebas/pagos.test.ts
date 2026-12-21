import { randomUUID } from 'node:crypto';
import contrato from '@pedidos/contratos/http/pagos-cobros.json' with { type: 'json' };
import type { Mensaje } from '@pedidos/contratos';
import { BusEnMemoria } from '@pedidos/plataforma/bus-en-memoria';
import { ConflictoDeConcurrencia } from '@pedidos/plataforma/error-de-dominio';
import { presentarse } from '@pedidos/plataforma/identidad';
import { baseDePrueba } from '@pedidos/plataforma/migrar';
import { eq, sql } from 'drizzle-orm';
import { afterAll, describe, expect, it } from 'vitest';
import { crearPagos, migraciones, PasarelaSimulada } from '../src/aplicacion';
import type { EventoDePago } from '../src/dominio/eventos';
import { AlmacenPostgres } from '../src/infraestructura/almacen-postgres';
import { eventos } from '../src/infraestructura/esquema';
import { listaDePagos, reembolsosPendientes } from '../src/lectura/esquema';

/** Confirma cuando la prueba lo pide, y falla cuando la prueba quiere. */
class PasarelaDePrueba extends PasarelaSimulada {
  readonly cobros: string[] = [];
  readonly claves: string[] = [];
  caida = false;
  override async iniciarCobro(c: { pagoId: string }) { this.cobros.push(c.pagoId); }
  override async reembolsar(r: { clave: string; pagoId: string; montoCentavos: number }) {
    this.claves.push(r.clave);
    if (this.caida) throw new Error('sin respuesta');
    return super.reembolsar(r);
  }
}

// #region componente
/** El servicio entero, por sus puertas de verdad: HTTP, mensajes y su base. Lo único que se reemplaza es lo que no es suyo. */
const CLAVE = 'clave-de-prueba-de-pagos', log = { info() {}, error() {} }, ocurrioEn = new Date('2026-12-14T18:00Z');
const db = await baseDePrueba(migraciones), bus = new BusEnMemoria(log), pasarela = new PasarelaDePrueba('', 'secreto-de-prueba');
afterAll(() => db.$client.end());
const publicados: Mensaje[] = [];
bus.alTodos((e) => { publicados.push(e); });
const pagos = crearPagos({ db, bus, log, reloj: { ahora: () => ocurrioEn }, pasarela, clave: CLAVE });

const pedir = async (metodo: string, ruta: string, cabeceras: Record<string, string> = {}, cuerpo?: unknown) =>
  pagos.app.request(ruta, { method: metodo, headers: { 'content-type': 'application/json', ...cabeceras }, body: cuerpo ? JSON.stringify(cuerpo) : undefined });
const comoPedidos = async () => ({ authorization: `Bearer ${await presentarse('pedidos', 'pagos', CLAVE)}` });
const despachar = async () => { while (await pagos.despachar() + await pagos.hablarConLaPasarela() > 0); await pagos.proyectar(); };
const webhook = (cuerpo: string, firma = pasarela.firmar(cuerpo)) => pedir('POST', '/api/pagos/webhook', { 'x-firma': firma }, JSON.parse(cuerpo));
// #endregion componente

/** Un pago cobrado de US$ 22.00. */
async function pagado() {
  const pedidoId = randomUUID();
  expect((await pedir('POST', '/interno/v1/cobros', await comoPedidos(), { pedidoId, montoCentavos: 2_200 })).status).toBe(202);
  await despachar();
  await webhook(JSON.stringify({ order: pedidoId, attempt: 1, charge: 'ref', status: 'approved' }));
  await despachar();
  return pedidoId;
}
const soporte = { 'x-agente': 'Ana' };
const devolver = (id: string, montoCentavos: number) => pedir('POST', `/api/pagos/${id}/reembolsos`, soporte, { montoCentavos, motivo: 'faltó un plato' });
const historia = async (id: string) => await (await pedir('GET', `/api/pagos/${id}/historia`, soporte)).json() as { estado: string; pasos: { texto: string; saldoCentavos: number }[] };
const deEste = (id: string) => publicados.filter((m) => m.pedidoId === id);

// #region contrato-proveedor
/** El lado de Pagos. Las mismas interacciones que Pedidos espera, contra el código de verdad: si Pagos quita un dato que alguien usa, falla aquí. */
describe('el contrato con Pedidos', () => {
  it.each(contrato.interacciones)('$descripcion', async ({ peticion, respuesta }) => {
    const r = await pedir(peticion.metodo, peticion.ruta, await comoPedidos(), peticion.cuerpo);
    expect(r.status).toBe(respuesta.estado);
    expect(await r.json()).toMatchObject(respuesta.cuerpo);                 // puede traer más, nunca menos
  });
});
// #endregion contrato-proveedor

// #region prueba-puerta
it('un cobro solo lo puede pedir Pedidos', async () => {
  const cobro = { pedidoId: randomUUID(), montoCentavos: 100 };
  expect((await pedir('POST', '/interno/v1/cobros', {}, cobro)).status).toBe(401);
  const deReparto = { authorization: `Bearer ${await presentarse('reparto', 'pagos', CLAVE)}` };
  expect((await pedir('POST', '/interno/v1/cobros', deReparto, cobro)).status).toBe(403);
});
// #endregion prueba-puerta

it('pedir el mismo cobro dos veces a la vez inicia uno', async () => {
  const cobro = { pedidoId: randomUUID(), montoCentavos: 2_200 }, cabeceras = await comoPedidos();
  const estados = await Promise.all([1, 2].map(async () => (await pedir('POST', '/interno/v1/cobros', cabeceras, cobro)).status));
  await despachar();
  expect(estados).toContain(202);
  expect(pasarela.cobros.filter((id) => id === cobro.pedidoId)).toHaveLength(1);
});

it('el webhook no le cree a cualquiera', async () => {
  expect((await webhook(JSON.stringify({ order: randomUUID(), attempt: 1, charge: 'x', status: 'approved' }), 'firma-inventada')).status).toBe(401);
});

it('cuenta lo que pasó, y nada más de lo que los otros necesitan', async () => {
  const id = await pagado();
  expect(deEste(id).map((m) => m.tipo)).toEqual(['PagoIniciado', 'PagoConfirmado']);
});

// #region prueba-almacen
describe('el almacén', () => {
  const almacen = new AlmacenPostgres(db);
  const iniciado = (pagoId: string): EventoDePago => ({ tipo: 'PagoIniciado', datos: { pagoId, pedidoId: pagoId, montoCentavos: 2_500, intento: 1 }, ocurrioEn });
  const autorizado = (pagoId: string): EventoDePago => ({ tipo: 'PagoAutorizado', datos: { pagoId, referenciaPasarela: 'ref' }, ocurrioEn });

  it('dos escriben a la vez sobre la misma versión: entra uno', async () => {
    const id = randomUUID(), flujo = `pago-${id}`;
    await almacen.agregar(flujo, [iniciado(id)], 0);
    const r = await Promise.allSettled([1, 2].map(() => almacen.agregar(flujo, [autorizado(id)], 1)));
    expect(r.map((x) => x.status).sort()).toEqual(['fulfilled', 'rejected']);
    expect(r.find((x) => x.status === 'rejected')?.reason).toBeInstanceOf(ConflictoDeConcurrencia);
  });

  it('la historia no se cambia ni se borra, ni siquiera por error', async () => {
    const id = randomUUID();
    await almacen.agregar(`pago-${id}`, [iniciado(id)], 0);
    await expect(db.update(eventos).set({ tipo: 'Otro' }).where(eq(eventos.flujo, `pago-${id}`))).rejects.toThrow();
    await expect(db.execute(sql`truncate pagos.eventos`)).rejects.toThrow();
    expect(await almacen.leer(`pago-${id}`)).toHaveLength(1);
  });
});
// #endregion prueba-almacen

describe('los reembolsos', () => {
  it('se devuelve en partes, nunca más de lo cobrado, y cada una se cuenta', async () => {
    const id = await pagado();
    expect((await devolver(id, 1_000)).status).toBe(202);
    await despachar();
    expect((await devolver(id, 1_201)).status).toBe(422);                    // solo quedan US$ 12.00
    const { estado, pasos } = await historia(id);
    expect([estado, pasos.at(-1)?.saldoCentavos]).toEqual(['reembolsado_en_parte', 1_200]);
    expect(deEste(id).at(-1)).toMatchObject({ tipo: 'ReembolsoHecho', montoCentavos: 1_000 });
  });

  it('cuando Pedidos lo ordena, se devuelve lo que falta; y repetir la orden no devuelve más', async () => {
    const id = await pagado();
    await devolver(id, 700);
    await despachar();
    const orden = (n: number) => bus.publicar({ id: `pedidos:${id}:${n}`, correlacion: id, causa: null, profundidad: 0, mensaje: { tipo: 'Reembolsar', version: 1, pedidoId: id, motivo: 'se canceló', ocurrioEn: ocurrioEn.toISOString() } });
    await orden(1);
    await despachar();
    await orden(2);
    await despachar();
    expect(deEste(id).filter((m) => m.tipo === 'ReembolsoHecho').map((m) => m.montoCentavos)).toEqual([700, 1_500]);
  });

  it('si el pedido nunca se pagó, no hay nada que devolver, y no es un error', async () => {
    const id = randomUUID();
    await bus.publicar({ id: `pedidos:${id}`, correlacion: id, causa: null, profundidad: 0, mensaje: { tipo: 'Reembolsar', version: 1, pedidoId: id, motivo: 'se canceló', ocurrioEn: ocurrioEn.toISOString() } });
    await despachar();
    expect(deEste(id)).toEqual([]);
  });

  it('uno que falla queda escrito, y el dinero vuelve a estar disponible', async () => {
    const id = await pagado();
    await devolver(id, 1_013);                                               // la pasarela simulada rechaza los que terminan en 13
    await despachar();
    expect((await historia(id)).pasos.at(-1)).toMatchObject({ texto: 'No se pudieron devolver US$ 10.13: tarjeta vencida', saldoCentavos: 2_200 });
    expect((await devolver(id, 2_200)).status).toBe(202);
    await despachar();
  });

  it('mientras la pasarela no contesta sigue pendiente, y después se reintenta con la misma clave', async () => {
    const id = await pagado(), pendientes = () => db.select().from(reembolsosPendientes).where(eq(reembolsosPendientes.pagoId, id));
    pasarela.caida = true;
    await devolver(id, 1_000);
    await expect(despachar()).rejects.toThrow('sin respuesta');
    await pagos.proyectar();
    expect(await pendientes()).toMatchObject([{ montoCentavos: 1_000 }]);
    expect((await devolver(id, 500)).status).toBe(409);
    pasarela.caida = false;
    await despachar();
    expect(await pendientes()).toEqual([]);
    expect(new Set(pasarela.claves.filter((c) => c.startsWith(`pago-${id}:`))).size).toBe(1);
  });
});

// #region prueba-historia-vieja
it('un pago guardado con la forma de 2026 se lee, se devuelve y no se vuelve a cobrar', async () => {
  const pagoId = randomUUID(), viejo = { flujo: `pago-${pagoId}`, ocurrioEn, metadatos: { importado: true as const } };
  await db.insert(eventos).values([
    { ...viejo, version: 1, tipo: 'PagoIniciado', datos: { pagoId, pedidoId: pagoId, montoCentavos: 2_500, intento: 1 } },
    { ...viejo, version: 2, tipo: 'PagoAutorizado', datos: { pagoId, referenciaPasarela: 'ch_7' } },
    { ...viejo, version: 3, tipo: 'PagoCapturado', datos: { pagoId, montoCentavos: 2_500 } },          // sin moneda ni comisión
  ]);
  await despachar();
  expect(pasarela.cobros).not.toContain(pagoId);
  expect(deEste(pagoId)).toEqual([]);
  expect((await devolver(pagoId, 1_000)).status).toBe(202);
  await despachar();
});
// #endregion prueba-historia-vieja

it('las vistas se pueden rehacer desde el primer evento', async () => {
  const id = await pagado();
  await devolver(id, 1_000);
  await despachar();
  const ver = () => db.select().from(listaDePagos).where(eq(listaDePagos.pagoId, id)), antes = await ver();
  expect(antes).toMatchObject([{ cobradoCentavos: 2_200, devueltoCentavos: 1_000 }]);
  await pagos.reconstruir();
  expect(await ver()).toEqual(antes);
});

it('sin decir quién atiende, soporte no ve nada', async () => {
  expect((await pedir('GET', '/api/pagos')).status).toBe(401);
});
