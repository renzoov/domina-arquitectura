// pnpm ensayo:apagar-pagos · con todo levantado, apaga Pagos, sigue vendiendo, lo enciende y comprueba que no se perdió nada.
import { execFileSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { setTimeout as esperar } from 'node:timers/promises';

const BASE = process.env.BASE ?? 'http://localhost:8080', uuid = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
const docker = (...a: string[]) => execFileSync('docker', ['compose', '--profile', 'completo', ...a], { cwd: '..', stdio: 'inherit' });
const cliente = { 'x-cliente-id': randomUUID() }, soporte = { 'x-agente': 'Ana' };
const pedir = async (metodo: string, ruta: string, cabeceras: object, cuerpo?: object) => {
  const r = await fetch(`${BASE}/api${ruta}`, { method: metodo, headers: { 'content-type': 'application/json', ...cabeceras }, body: cuerpo && JSON.stringify(cuerpo) });
  return { estado: r.status, cuerpo: r.status === 204 ? null : await r.json() as Record<string, any> };
};
function comprobar(que: string, bien: boolean, visto?: unknown) {
  console.log(`${bien ? '✔' : '✘'} ${que}`);
  if (!bien) { console.log(visto); process.exit(1); }
}
async function cuando(que: string, ruta: string, cabeceras: object, sirve: (c: Record<string, any>) => boolean) {
  let visto;
  for (let i = 0; i < 60; i++, await esperar(500)) { visto = await pedir('GET', ruta, cabeceras); if (visto.estado === 200 && sirve(visto.cuerpo!)) return comprobar(que, true); }
  comprobar(que, false, visto);
}
const nuevo = async () => (await pedir('POST', '/pedidos', { ...cliente, 'idempotency-key': randomUUID() },
  { restauranteId: uuid(1), platos: [{ platoId: uuid(11), cantidad: 2 }], direccion: { calle: 'Av. Larco 400', latitud: -12.1191, longitud: -77.0311 } })).cuerpo!.pedidoId as string;

// #region ensayo
const pagado = await nuevo();
await pedir('POST', `/pedidos/${pagado}/pagar`, cliente);
await cuando('un pedido se paga, pasando por dos servicios', `/seguimiento/${pagado}`, cliente, (s) => s.pago === 'pagado');

docker('stop', 'pagos');
const sinPagar = await nuevo();
comprobar('con Pagos apagado se sigue pidiendo', !!sinPagar);
const intento = await pedir('POST', `/pedidos/${sinPagar}/pagar`, cliente);
comprobar('al pagar, se dice la verdad', intento.estado === 503 && intento.cuerpo!.mensaje.includes('Tu pedido está guardado'), intento);
comprobar('cancelar uno ya pagado se acepta', (await pedir('DELETE', `/pedidos/${pagado}`, cliente)).estado === 204);
await cuando('soporte ve el pedido, y que el pago no se pudo consultar', `/soporte/pedidos/${pagado}`, soporte, (p) => p.pedido.cierre === 'cancelado' && !p.pago.disponible);

docker('start', 'pagos');
await cuando('al volver, Pagos encuentra la orden en su cola y devuelve el dinero', `/seguimiento/${pagado}`, cliente, (s) => s.pago === 'devuelto');
await esperar(11_000);                                                // lo que tarda el interruptor en volver a probar
await pedir('POST', `/pedidos/${sinPagar}/pagar`, cliente);
await cuando('y el que estaba esperando se paga', `/seguimiento/${sinPagar}`, cliente, (s) => s.pago === 'pagado');
// #endregion ensayo
const fuera = await fetch(`${BASE}/interno/v1/cobros`, { method: 'POST' });
comprobar('desde fuera no se llega a las rutas internas', fuera.status !== 202 && !(fuera.headers.get('content-type') ?? '').includes('json'), fuera.status);
