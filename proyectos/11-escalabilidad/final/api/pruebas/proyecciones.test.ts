import { randomUUID } from 'node:crypto';
import type { EventoDeIntegracion, Mensaje } from '@pedidos/contratos';
import { eq } from 'drizzle-orm';
import { describe, expect, it } from 'vitest';
import { ejecutarProyeccion, reconstruir, registroComun, type Proyeccion } from '../src/compartido/infraestructura/proyecciones';
import { filasDeCocina } from '../src/modulos/cocina/interno/lectura/esquema';
import { aplicarPantalla, crearProyeccionDePantalla } from '../src/modulos/cocina/interno/lectura/proyeccion-pantalla';
import { crearProyeccionDeSeguimiento } from '../src/modulos/pedidos/interno/lectura/proyeccion-seguimiento';
import { Avisos } from '../src/compartido/infraestructura/avisos';
import { MemoriaLocal } from '../src/compartido/infraestructura/memoria-local';
import { escenario, prepararSistema } from './probar';

const avisos = new Avisos(new MemoriaLocal());

const sistema = prepararSistema();
const { app, db, despachar, pedir } = sistema;

/** Fabrica eventos de una misma comanda. Usa los tipos de los contratos: si uno cambia, esto deja de compilar. */
function unaComanda() {
  const de = { version: 1 as const, comandaId: randomUUID(), pedidoId: randomUUID(), restauranteId: randomUUID(), ocurrioEn: '2026-12-14T18:00:00.000Z' };
  return {
    ...de,
    creada: { ...de, tipo: 'ComandaCreada', codigo: 'A-27', notas: null, lineas: [{ platoId: randomUUID(), nombre: 'Pizza', cantidad: 2 }] } satisfies EventoDeIntegracion,
    lista: { ...de, tipo: 'ComandaLista', clienteId: randomUUID(), origen: { latitud: 0, longitud: 0 }, destino: { calle: 'Larco', latitud: 0, longitud: 0 } } satisfies EventoDeIntegracion,
    asignado: { ...de, tipo: 'RepartidorAsignado', clienteId: randomUUID(), repartidor: 'Rosa' } satisfies EventoDeIntegracion,
  };
}

// #region prueba-proyeccion
describe('la proyección de la pantalla', () => {
  const aplicar = (...eventos: EventoDeIntegracion[]) => db.transaction(async (tx) => { for (const e of eventos) await aplicarPantalla(tx, e); });

  it('dados estos eventos, la fila queda así; y repetirlos no cambia nada', async () => {
    const c = unaComanda();
    await aplicar(c.creada, c.asignado, c.lista);
    const leer = () => db.select().from(filasDeCocina).where(eq(filasDeCocina.comandaId, c.comandaId));
    const antes = await leer();
    expect(antes).toMatchObject([{ codigo: 'A-27', platos: ['2× Pizza'], estado: 'lista', repartidor: 'Rosa' }]);
    await aplicar(c.creada, c.lista);
    expect((await leer())[0]).toEqual(antes[0]);
  });
});
// #endregion prueba-proyeccion

it('si falla a la mitad, no pierde ni repite: retoma en el evento que falló', async () => {
  const e = await escenario(sistema);
  await e.nuevoPedido(); await e.nuevoPedido();
  await despachar();
  const vistos: Mensaje[] = [];
  let falla = true;
  const p: Proyeccion<Mensaje> = {
    fuente: registroComun,
    nombre: `prueba-${randomUUID()}`, vaciar: async () => {},
    async aplicar(_tx, ev) { if (vistos.length === 1 && falla) { falla = false; throw new Error('se cayó'); } vistos.push(ev); return undefined; },
  };
  await expect(ejecutarProyeccion(db, p)).rejects.toThrow('se cayó');
  await ejecutarProyeccion(db, p);
  expect(vistos).toEqual((await registroComun.leer(db, 0, vistos.length)).map((x) => x.evento));
  expect(vistos.length).toBeGreaterThan(1);
});

// #region prueba-reconstruir
it('se puede tirar la vista y reconstruirla desde los eventos: queda igual', async () => {
  const e = await escenario(sistema);
  const id = await e.nuevoPedido();
  await e.pagar(id);
  await e.aceptar(id);
  await despachar();
  await e.cocinar((await e.pantalla())[0]!.comandaId, 'aceptar', 'iniciar');
  const [pantalla, seguimiento] = [await e.pantalla(), await e.ver(id)];

  await reconstruir(db, crearProyeccionDePantalla(avisos));
  await reconstruir(db, crearProyeccionDeSeguimiento(avisos));
  expect([await e.pantalla(), await e.ver(id)]).toEqual([pantalla, seguimiento]);
});
// #endregion prueba-reconstruir

// #region prueba-leer-lo-propio
it('quien acaba de pedir ve su pedido aunque la proyección esté atrasada', async () => {
  const e = await escenario(sistema), otro = await escenario(sistema);
  const id = await e.nuevoPedido();                                     // nadie despachó todavía: no hay fila
  const espera = e.ver(id);
  await despachar();
  expect((await espera).pasos.map((p) => p.nombre)).toEqual(['recibido']);

  const sinFila = await e.nuevoPedido();                                // esta vez, la proyección no llega a tiempo
  expect(await e.ver(sinFila)).toMatchObject({ pasos: [{ nombre: 'recibido' }] });
  expect((await pedir('GET', `/seguimiento/${sinFila}`, otro.cliente)).status).toBe(404);
});
// #endregion prueba-leer-lo-propio

it('la pantalla recibe en vivo la fila completa, y solo de su cocina', async () => {
  const e = await escenario(sistema), otro = await escenario(sistema);
  const corte = new AbortController();
  const r = await app.request(`/api/cocina/pantalla/cambios?restaurante=${e.restauranteId}`, { signal: corte.signal });
  const lector = r.body!.pipeThrough(new TextDecoderStream()).getReader();
  expect((await lector.read()).value).toContain('event: latido');
  for (const x of [otro, e]) { const id = await x.nuevoPedido(); await x.aceptar(id); await x.pagar(id); }
  const { value } = await lector.read();
  expect(value).toContain('event: fila');
  expect(JSON.parse(value!.match(/data: (.*)/)![1]!)).toMatchObject({ restauranteId: e.restauranteId, estado: 'pendiente', platos: ['2× Pizza'] });
  await lector.cancel();
  corte.abort();
});

it('/salud dice cuánto le falta a cada proyección', async () => {
  const atrasos = async () => (await (await app.request('/salud')).json() as { atrasos: Record<string, number> }).atrasos;
  await despachar();
  expect(await atrasos()).toEqual({ seguimiento: 0, 'pantalla-de-cocina': 0, 'pagos-lista': 0, 'pagos-reembolsos-pendientes': 0 });
});
