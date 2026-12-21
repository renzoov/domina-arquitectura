import { randomUUID } from 'node:crypto';
import type { Mensaje } from '@pedidos/contratos';
import { BusEnMemoria } from '@pedidos/plataforma/bus-en-memoria';
import { baseDePrueba } from '@pedidos/plataforma/migrar';
import { afterAll, beforeEach, expect, it } from 'vitest';
import { crearReparto, mapasSimulados, migraciones } from '../src/aplicacion';
import { entregas, outbox, repartidores } from '../src/esquema';

const log = { info() {}, error() {} }, db = await baseDePrueba(migraciones), bus = new BusEnMemoria(log), publicados: Mensaje[] = [];
afterAll(() => db.$client.end());
bus.alTodos((e) => { publicados.push(e); });
let ahora = new Date();
const reparto = crearReparto({ db, bus, log, mapas: mapasSimulados, reloj: { ahora: () => ahora } });

beforeEach(async () => { await db.delete(outbox); await db.delete(entregas); await db.delete(repartidores); publicados.length = 0; ahora = new Date(); });
const repartidor = async (nombre: string, latitud: number) => { const id = randomUUID(); await db.insert(repartidores).values({ id, nombre, latitud, longitud: 0 }); return id; };
async function comandaLista(n = 1) {
  const pedidoId = randomUUID(), mensaje: Mensaje = {
    tipo: 'ComandaLista', version: 1, pedidoId, comandaId: randomUUID(), restauranteId: randomUUID(), clienteId: randomUUID(), ocurrioEn: ahora.toISOString(),
    origen: { latitud: 0, longitud: 0 }, destino: { calle: 'Larco', latitud: 1, longitud: 1 },
  };
  for (let i = 0; i < n; i++) await bus.publicar({ id: `cocina:${pedidoId}`, correlacion: pedidoId, causa: null, profundidad: 0, mensaje });
  await reparto.despachar();
  return pedidoId;
}
const completar = async (pedidoId: string, quien: string, en?: Date) => {
  const r = await reparto.app.request(`/api/reparto/mias/${pedidoId}/completar`, { method: 'POST', headers: { 'content-type': 'application/json', 'x-repartidor-id': quien }, body: JSON.stringify(en ? { en } : {}) });
  await reparto.despachar();
  return r.status;
};

it('la comanda lista va con quien está más cerca; si el mensaje se repite, la entrega es la misma', async () => {
  await repartidor('Manuel', 5);
  await repartidor('Rosa', 1);
  const pedidoId = await comandaLista(2);
  expect(publicados.filter((m) => m.tipo === 'RepartidorAsignado')).toMatchObject([{ pedidoId, repartidor: 'Rosa' }]);
});

it('sin nadie libre espera, y sale con el primero que termina', async () => {
  const rosa = await repartidor('Rosa', 1), primera = await comandaLista(), segunda = await comandaLista();
  expect(publicados.filter((m) => m.tipo === 'RepartidorAsignado')).toHaveLength(1);
  await completar(primera, rosa);
  expect(publicados.at(-1)).toMatchObject({ tipo: 'RepartidorAsignado', pedidoId: segunda });
});

// #region prueba-completar
it('el teléfono avisa tarde y dos veces: cuenta una, con la hora en que se entregó', async () => {
  const rosa = await repartidor('Rosa', 1), pedidoId = await comandaLista();
  const entregado = new Date(Date.now() + 60_000);
  ahora = new Date(Date.now() + 20 * 60_000);                                // veinte minutos después recuperó la señal
  expect([await completar(pedidoId, rosa, entregado), await completar(pedidoId, rosa, entregado)]).toEqual([204, 204]);
  expect(publicados.filter((m) => m.tipo === 'EntregaCompletada')).toMatchObject([{ pedidoId, ocurrioEn: entregado.toISOString() }]);
});

it('la entrega de otro no se puede completar', async () => {
  await repartidor('Rosa', 1);
  const pedidoId = await comandaLista();
  expect(await completar(pedidoId, randomUUID())).toBe(409);
});
// #endregion prueba-completar
