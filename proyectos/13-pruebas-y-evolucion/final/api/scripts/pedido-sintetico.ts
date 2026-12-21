// pnpm sintetico [http://localhost:3000] · un pedido de verdad, de punta a punta. Pensado para correr cada 5 minutos.
import { randomUUID } from 'node:crypto';
import { setTimeout as esperar } from 'node:timers/promises';

const URL_API = `${process.argv[2] ?? 'http://localhost:3000'}/api`;
const uuid = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
const RESTAURANTE = process.env.RESTAURANTE ?? uuid(1), PLATO = process.env.PLATO ?? uuid(11);

// #region sintetico
/** Un cliente que no existe pide, paga y cancela. Si algo no llega a tiempo, sale con error y la alerta suena. */
const cliente = { 'x-cliente-id': randomUUID(), 'content-type': 'application/json' };
async function llamar<T>(metodo: string, ruta: string, cuerpo?: object): Promise<T> {
  const r = await fetch(URL_API + ruta, { method: metodo, headers: cliente, body: JSON.stringify(cuerpo), signal: AbortSignal.timeout(3_000) });
  if (!r.ok) throw new Error(`${metodo} ${ruta}: ${r.status} ${await r.text()}`);
  return (r.status === 204 ? undefined : await r.json()) as T;
}
async function hasta(que: string, ruta: string, listo: (p: { pago: string; estado: string }) => boolean) {
  for (const limite = Date.now() + 10_000; Date.now() < limite; await esperar(250)) if (listo(await llamar('GET', ruta))) return;
  throw new Error(`Se esperó 10 segundos y no pasó: ${que}`);
}

const t0 = performance.now();
const { pedidoId } = await llamar<{ pedidoId: string }>('POST', '/pedidos', {
  restauranteId: RESTAURANTE, platos: [{ platoId: PLATO, cantidad: 2 }], direccion: { calle: 'Pedido sintético', latitud: -12.1191, longitud: -77.0311 },
});
await llamar('POST', `/pedidos/${pedidoId}/pagar`, {});
await hasta('el pago confirmado', `/pedidos/${pedidoId}`, (p) => p.pago === 'pagado');
await llamar('DELETE', `/pedidos/${pedidoId}`);
await hasta('el pedido cancelado', `/pedidos/${pedidoId}`, (p) => p.estado === 'cancelado');
console.log(`✔ pidió, pagó y canceló en ${Math.round(performance.now() - t0)} ms`);
// #endregion sintetico
