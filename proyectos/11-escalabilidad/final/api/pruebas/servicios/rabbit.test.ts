import { randomUUID } from 'node:crypto';
import { setTimeout as esperar } from 'node:timers/promises';
import amqp from 'amqplib';
import { afterAll, describe, expect, it } from 'vitest';
import type { Sobre } from '../../src/compartido/infraestructura/bus';
import { BrokerNoDisponible, BusRabbit } from '../../src/compartido/infraestructura/bus-rabbit';
import { leerConfig } from '../../src/configuracion';
import { escenario, prepararSistema } from '../probar';

const { RABBIT_URL } = leerConfig(), log = { info() {}, error() {} };
const cerrar: (() => Promise<unknown>)[] = [];
afterAll(async () => { for (const c of cerrar) await c(); });

/** Las colas de cada prueba llevan su propio prefijo, y se borran al final. */
function sistemaDeColas() {
  const prefijo = `prueba-${randomUUID().slice(0, 8)}`;
  cerrar.push(async () => {
    const conexion = await amqp.connect(RABBIT_URL), canal = await conexion.createChannel();
    for (const c of ['cocina', 'pagos', 'pedidos', 'reparto', 'notificaciones'].flatMap((m) => [m, `${m}.espera.50`, `${m}.espera.100`]).concat('muertos')) await canal.deleteQueue(`${prefijo}.${c}`);
    await canal.deleteExchange(`${prefijo}.mensajes`);
    await conexion.close();
  });
  const bus = () => { const b = new BusRabbit(RABBIT_URL, log, prefijo, [50, 100]); cerrar.unshift(() => b.cerrar()); return b; };
  const muertos = async () => {
    const conexion = await amqp.connect(RABBIT_URL), canal = await conexion.createChannel();
    const m = await canal.get(`${prefijo}.muertos`, { noAck: true });
    await conexion.close();
    return m;
  };
  return { prefijo, bus, muertos };
}
const pagado = (): Sobre => {
  const pedidoId = randomUUID();
  return { id: `pagos:${randomUUID()}`, correlacion: pedidoId, causa: null, profundidad: 0, mensaje: { tipo: 'PagoConfirmado', version: 1, pedidoId, montoCentavos: 100, ocurrioEn: new Date().toISOString() } };
};
/** Se espera una condición, nunca un tiempo fijo. */
async function hasta<T>(leer: () => Promise<T> | T, sirve: (x: T) => boolean): Promise<T> {
  for (const limite = Date.now() + 10_000; ; await esperar(25)) {
    const x = await leer();
    if (sirve(x)) return x;
    if (Date.now() > limite) throw new Error(`No llegó a pasar. Lo último: ${JSON.stringify(x)}`);
  }
}

// #region prueba-colas
it('cada módulo recibe una copia, y dos instancias del mismo módulo se la reparten', async () => {
  const { bus } = sistemaDeColas(), recibidos: string[] = [];
  for (const instancia of ['a', 'b']) {
    const b = bus();
    b.al('PagoConfirmado', 'cocina', async (m) => { recibidos.push(`cocina:${m.pedidoId}`); });
    if (instancia === 'a') b.al('PagoConfirmado', 'notificaciones', async (m) => { recibidos.push(`notificaciones:${m.pedidoId}`); });
    await b.arrancar();
  }
  const emisor = bus(), sobres = Array.from({ length: 10 }, pagado);
  await emisor.arrancar();
  for (const s of sobres) await emisor.publicar(s);
  await hasta(() => recibidos.length, (n) => n >= 20);
  expect(recibidos.sort()).toEqual(sobres.flatMap((s) => [`cocina:${s.correlacion}`, `notificaciones:${s.correlacion}`]).sort());
});
// #endregion prueba-colas

// #region prueba-reintentos
describe('cuando un manejador falla', () => {
  it('se reintenta más tarde, y los otros módulos no lo reciben otra vez', async () => {
    const { bus } = sistemaDeColas(), b = bus();
    let intentos = 0, avisos = 0;
    b.al('PagoConfirmado', 'cocina', async () => { if (++intentos < 3) throw new Error('la base no responde'); });
    b.al('PagoConfirmado', 'notificaciones', async () => { avisos++; });
    await b.arrancar();
    await b.publicar(pagado());
    await hasta(() => intentos, (n) => n === 3);
    expect(avisos).toBe(1);
  });

  it('agotados los intentos, queda en la cola de muertos con el motivo', async () => {
    const { bus, muertos, prefijo } = sistemaDeColas(), b = bus(), sobre = pagado();
    b.al('PagoConfirmado', 'cocina', async () => { throw new Error('siempre falla'); });
    await b.arrancar();
    await b.publicar(sobre);
    const m = await hasta(muertos, (x) => x !== false);
    expect(m && [m.properties.messageId, m.properties.headers]).toEqual([sobre.id, { 'x-cola': `${prefijo}.cocina`, 'x-error': 'Error: siempre falla' }]);
  });

  it('un mensaje que no se entiende va directo: esperar no lo arregla', async () => {
    const { bus, muertos } = sistemaDeColas(), b = bus();
    let llamadas = 0;
    b.al('PagoConfirmado', 'cocina', async () => { llamadas++; });
    await b.arrancar();
    const s = pagado();
    await b.publicar({ ...s, mensaje: { ...s.mensaje, montoCentavos: 'cien' } } as unknown as Sobre);
    await hasta(muertos, (x) => x !== false);
    expect(llamadas).toBe(0);
  });
});
// #endregion prueba-reintentos

it('sin conexión, publicar falla y no se cuenta como intento', async () => {
  const b = new BusRabbit(RABBIT_URL, log);
  await expect(b.publicar(pagado())).rejects.toBeInstanceOf(BrokerNoDisponible);
});

describe('el sistema entero por RabbitMQ', () => {
  const bus = sistemaDeColas().bus();
  const sistema = prepararSistema({ bus });
  /** Aquí nada pasa en el momento: se empuja lo pendiente hasta que se cumpla lo que se espera. */
  const cuando = <T>(leer: () => Promise<T>, sirve: (x: T) => boolean) => hasta(async () => { await sistema.despachar(); return leer(); }, sirve);

  it('un pedido se paga, se cancela, y el dinero vuelve una vez', async () => {
    await bus.arrancar();
    const e = await escenario(sistema), id = await e.nuevoPedido();
    await e.aceptar(id);
    await e.pagar(id);
    await cuando(e.pantalla, (p) => p.length === 1);
    await cuando(() => e.ver(id), (v) => v.pago === 'pagado');
    await sistema.pedir('DELETE', `/pedidos/${id}`, e.cliente);
    await cuando(() => e.ver(id), (v) => v.pago === 'devuelto');
    expect(e.reembolsado(id)).toEqual([2_200]);
    expect(await cuando(e.pantalla, (p) => p.length === 0)).toEqual([]);
  });
});
