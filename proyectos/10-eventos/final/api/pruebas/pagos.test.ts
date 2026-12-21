import { randomUUID } from 'node:crypto';
import { eq, sql } from 'drizzle-orm';
import { describe, expect, it } from 'vitest';
import { ConflictoDeConcurrencia } from '../src/compartido/dominio/error-de-dominio';
import { reconstruir } from '../src/compartido/infraestructura/proyecciones';
import { eventos } from '../src/modulos/pagos/interno/infraestructura/esquema';
import { AlmacenPostgres } from '../src/modulos/pagos/interno/infraestructura/almacen-postgres';
import type { EventoDePago } from '../src/modulos/pagos/interno/dominio/eventos';
import { listaDePagos, reembolsosPendientes } from '../src/modulos/pagos/interno/lectura/esquema';
import { proyeccionesDePagos } from '../src/modulos/pagos/interno/lectura/proyecciones';
import { escenario, prepararSistema } from './probar';

const sistema = prepararSistema();
const { db, pedir, despachar, pasarela, correos } = sistema;
const almacen = new AlmacenPostgres(db), ocurrioEn = new Date('2026-12-14T18:00Z');
const iniciado = (pagoId: string): EventoDePago => ({ tipo: 'PagoIniciado', datos: { pagoId, pedidoId: pagoId, montoCentavos: 2_500, intento: 1 }, ocurrioEn });
const autorizado = (pagoId: string): EventoDePago => ({ tipo: 'PagoAutorizado', datos: { pagoId, referenciaPasarela: 'ref' }, ocurrioEn });

/** Un pedido pagado de US$ 22.00. */
const pagado = async () => { const e = await escenario(sistema), id = await e.nuevoPedido(); await e.pagar(id); return { e, id }; };
const soporte = { 'x-agente': 'Ana' };
const devolver = (id: string, montoCentavos: number) => pedir('POST', `/pagos/${id}/reembolsos`, soporte, { montoCentavos, motivo: 'faltó un plato' });
const historia = async (id: string) => await (await pedir('GET', `/pagos/${id}/historia`, soporte)).json() as { estado: string; pasos: { texto: string; saldoCentavos: number }[] };

// #region prueba-almacen
describe('el almacén', () => {
  it('dos escriben a la vez sobre la misma versión: entra uno', async () => {
    const id = randomUUID(), flujo = `pago-${id}`;
    await almacen.agregar(flujo, [iniciado(id)], 0);
    const r = await Promise.allSettled([1, 2].map(() => almacen.agregar(flujo, [autorizado(id)], 1)));
    expect(r.map((x) => x.status).sort()).toEqual(['fulfilled', 'rejected']);
    expect(r.find((x) => x.status === 'rejected')?.reason).toBeInstanceOf(ConflictoDeConcurrencia);
    expect((await almacen.leer(flujo)).map((e) => e.version)).toEqual([1, 2]);
  });

  it('la historia no se cambia ni se borra, ni siquiera por error', async () => {
    const id = randomUUID();
    await almacen.agregar(`pago-${id}`, [iniciado(id)], 0);
    await expect(db.update(eventos).set({ tipo: 'Otro' }).where(eq(eventos.flujo, `pago-${id}`))).rejects.toThrow();
    await expect(db.delete(eventos).where(eq(eventos.flujo, `pago-${id}`))).rejects.toThrow();
    await expect(db.execute(sql`truncate pagos.eventos`)).rejects.toThrow();
    expect(await almacen.leer(`pago-${id}`)).toHaveLength(1);
  });
});
// #endregion prueba-almacen

it('un evento con otra forma no llega a guardarse', async () => {
  const id = randomUUID();
  await expect(almacen.agregar(`pago-${id}`, [{ ...iniciado(id), datos: { pagoId: id, monto: 2_500 } } as unknown as EventoDePago], 0)).rejects.toThrow();
  expect(await almacen.leer(`pago-${id}`)).toEqual([]);
});

// #region prueba-reembolsos-parciales
it('se devuelve en partes, nunca más de lo cobrado, y la historia lo cuenta todo', async () => {
  const { e, id } = await pagado();
  expect((await devolver(id, 1_000)).status).toBe(202);
  await despachar();
  expect((await devolver(id, 1_201)).status).toBe(422);                    // solo quedan US$ 12.00
  const { estado, pasos } = await historia(id);
  expect(estado).toBe('reembolsado_en_parte');
  expect(pasos.map((p) => p.saldoCentavos)).toEqual([0, 0, 2_200, 2_200, 1_200]);
  expect(pasos[3]!.texto).toContain('Ana pidió devolver');
  expect(correos.filter((c) => c.clienteId === e.clienteId).map((c) => c.texto)).toEqual(['Te devolvimos US$ 10.00']);
});
// #endregion prueba-reembolsos-parciales

it('un reembolso que falla queda escrito, y el dinero vuelve a estar disponible', async () => {
  const { id } = await pagado();
  await devolver(id, 1_013);                                               // la pasarela simulada rechaza los que terminan en 13
  await despachar();
  expect((await historia(id)).pasos.at(-1)).toMatchObject({ texto: 'No se pudieron devolver US$ 10.13: tarjeta vencida', saldoCentavos: 2_200 });
  expect((await devolver(id, 2_200)).status).toBe(202);
});

it('mientras la pasarela no contesta, el reembolso sigue pendiente y no se pide otro; después se reintenta con la misma clave', async () => {
  const { id } = await pagado();
  pasarela.caida = true;
  await devolver(id, 1_000);
  await expect(despachar()).rejects.toThrow('sin respuesta');
  await sistema.proyectar();
  const pendientes = () => db.select().from(reembolsosPendientes).where(eq(reembolsosPendientes.pagoId, id));
  expect(await pendientes()).toMatchObject([{ montoCentavos: 1_000 }]);
  expect((await devolver(id, 500)).status).toBe(409);
  pasarela.caida = false;
  await despachar();
  expect(await pendientes()).toEqual([]);
  expect(new Set(pasarela.claves.filter((c) => c.startsWith(`pago-${id}:4`))).size).toBe(1);
});

it('al cancelar después de una devolución parcial, se devuelve solo lo que falta', async () => {
  const { e, id } = await pagado();
  await devolver(id, 700);
  await despachar();
  await pedir('DELETE', `/pedidos/${id}`, e.cliente);
  await despachar();
  expect(e.reembolsado(id)).toEqual([700, 1_500]);
});

// #region prueba-historia-vieja
it('un pago guardado con la forma de 2026 se lee, se devuelve y no se vuelve a cobrar', async () => {
  const pagoId = randomUUID(), viejo = { flujo: `pago-${pagoId}`, ocurrioEn, metadatos: { importado: true as const } };
  await db.insert(eventos).values([
    { ...viejo, version: 1, tipo: 'PagoIniciado', datos: { pagoId, pedidoId: pagoId, montoCentavos: 2_500, intento: 1 } },
    { ...viejo, version: 2, tipo: 'PagoAutorizado', datos: { pagoId, referenciaPasarela: 'ch_7' } },
    { ...viejo, version: 3, tipo: 'PagoCapturado', datos: { pagoId, montoCentavos: 2_500 } },          // sin moneda ni comisión
  ]);
  expect((await almacen.leer(viejo.flujo))[2]!.datos).toMatchObject({ moneda: 'USD', comisionCentavos: null });
  await despachar();
  expect(pasarela.cobros.filter((c) => c.pagoId === pagoId)).toEqual([]);
  expect((await devolver(pagoId, 1_000)).status).toBe(202);
});
// #endregion prueba-historia-vieja

it('las vistas de pagos se pueden rehacer desde el primer evento', async () => {
  const { id } = await pagado();
  await devolver(id, 1_000);
  await despachar();
  const ver = () => db.select().from(listaDePagos).where(eq(listaDePagos.pagoId, id));
  const antes = await ver();
  expect(antes).toMatchObject([{ cobradoCentavos: 2_200, devueltoCentavos: 1_000 }]);
  for (const p of proyeccionesDePagos) await reconstruir(db, p);
  expect(await ver()).toEqual(antes);
});

it('sin decir quién atiende, soporte no ve nada', async () => {
  expect((await pedir('GET', '/pagos')).status).toBe(401);
});
