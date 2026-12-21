import { randomUUID } from 'node:crypto';
import { setTimeout as esperar } from 'node:timers/promises';
import { BusRabbit } from '@pedidos/plataforma/bus-rabbit';
import { afterAll, expect, it } from 'vitest';
import { escenario, prepararSistema } from '../probar';

// #region prueba-rabbit
const prefijo = `prueba-${randomUUID().slice(0, 8)}`, buses: BusRabbit[] = [], log = { info() {}, error() {} };
/** Cada servicio con su conexión, como en producción. */
const sistema = prepararSistema({ busDe: () => { const b = new BusRabbit(process.env.RABBIT_URL ?? 'amqp://pedidos:pedidos@localhost:5672', log, prefijo, [50, 100]); buses.push(b); return b; } });
afterAll(() => Promise.all(buses.map((b) => b.cerrar())));

/** Aquí nada pasa en el momento: se empuja lo pendiente hasta que se cumpla lo que se espera. */
async function cuando<T>(leer: () => Promise<T>, sirve: (x: T) => boolean): Promise<T> {
  for (const limite = Date.now() + 10_000; ; await esperar(25)) {
    await sistema.despachar();
    const x = await leer();
    if (sirve(x)) return x;
    if (Date.now() > limite) throw new Error(`No llegó a pasar. Lo último: ${JSON.stringify(x)}`);
  }
}

it('un pedido cruza los cuatro servicios, se cancela, y el dinero vuelve una vez', async () => {
  await Promise.all(buses.map((b) => b.arrancar()));
  const e = await escenario(sistema), id = await e.nuevoPedido();
  await e.aceptar(id);
  await e.pagar(id);
  await cuando(e.pantalla, (p) => p.length === 1);
  await cuando(() => e.ver(id), (v) => v.pago === 'pagado');
  await sistema.pedir('DELETE', `/pedidos/${id}`, e.cliente);
  await cuando(() => e.ver(id), (v) => v.pago === 'devuelto');
  expect(e.reembolsado(id)).toEqual([2_200]);
  await cuando(async () => sistema.correos.filter((c) => c.clienteId === e.clienteId).map((c) => c.texto), (t) => t.includes('Te devolvimos US$ 22.00'));
});
// #endregion prueba-rabbit
