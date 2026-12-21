import type { PantallaSeguimiento } from '@pedidos/contratos-app';
import { crearServicios as serviciosDePrueba } from '@pedidos/servicios';
import { describe, expect, it } from 'vitest';
import { crearBff } from './aplicacion';
import { crearServicios, type Pedir } from './servicios';

// #region preparar
/** El BFF de verdad contra los servicios de verdad, sin abrir ningún puerto. Cada prueba puede romper uno. */
function preparar(rotos: Partial<Record<'menu' | 'pedidos' | 'reparto', Pedir>> = {}) {
  const s = serviciosDePrueba();
  const en = (app: { request: (ruta: string, o: RequestInit) => Response | Promise<Response> }): Pedir => async (ruta, o) => app.request(ruta, o);
  const bff = crearBff(crearServicios({ menu: en(s.menu), pedidos: en(s.pedidos), reparto: en(s.reparto), ...rotos }), 5);
  const como = (cookie = '') => (ruta: string, o: RequestInit = {}) => bff.request(`/bff${ruta}`, { ...o, headers: { cookie } });
  return { ...s, como };
}
async function conPedido(rotos?: Parameters<typeof preparar>[0]) {
  const s = preparar(rotos), r = await s.como()('/pedidos', { method: 'POST', body: JSON.stringify({ restauranteId: 'polleria', lineas: [{ platoId: 'pollo', cantidad: 2 }], totalVistoCentavos: 1_700 }) });
  const { id } = await r.json() as { id: string }, cookie = r.headers.get('set-cookie')!;
  return { ...s, id, cookie, pedir: s.como(cookie.split(';')[0]) };
}
// #endregion preparar

// #region prueba-seguimiento
describe('la pantalla de seguimiento', () => {
  it('junta el pedido y la entrega en lo que la pantalla muestra', async () => {
    const { id, pedir, pedidos, reparto } = await conPedido();
    for (const paso of ['empezar', 'listo']) await pedidos.request(`/pedidos/${id}/${paso}`, { method: 'POST' });
    await reparto.request(`/entregas/${id}/enviar`, { method: 'POST' });
    expect(await (await pedir(`/pantallas/seguimiento/${id}`)).json()).toEqual({
      id, restaurante: 'Pollería Don Lucho', estado: 'en_camino', lineas: ['2 × Pollo a la brasa (1/4)'], totalTexto: 'US$ 17.00', etaMin: 12, repartidor: 'Rosa', puedeCancelar: false,
    });
  });
  it('si Reparto se cuelga, la pantalla sale igual, y enseguida', async () => {
    const colgado: Pedir = (_r, { signal }) => new Promise((_, no) => { signal!.addEventListener('abort', () => no(signal!.reason)); });
    const { id, pedir } = await conPedido({ reparto: colgado }), t0 = performance.now();
    expect(await (await pedir(`/pantallas/seguimiento/${id}`)).json()).toMatchObject({ estado: 'confirmado', etaMin: null, repartidor: null, puedeCancelar: true });
    expect(performance.now() - t0).toBeLessThan(800);
  });
  it('«no existe», «no es tuyo» y «no contesta» no son lo mismo', async () => {
    const { id, como, pedir } = await conPedido();
    expect((await pedir('/pantallas/seguimiento/inventado')).status).toBe(404);
    expect((await como('sesion=otra-persona')(`/pantallas/seguimiento/${id}`)).status).toBe(404);
    expect((await preparar({ pedidos: async () => { throw new Error('sin red'); } }).como()(`/pantallas/seguimiento/${id}`)).status).toBe(503);
  });
});
// #endregion prueba-seguimiento

it('avisa en vivo cuando algo cambia, y solo entonces', async () => {
  const { id, pedir, pedidos } = await conPedido();
  const lector = (await pedir(`/pantallas/seguimiento/${id}/eventos`)).body!.pipeThrough(new TextDecoderStream()).getReader();
  const siguiente = async () => (JSON.parse((await lector.read()).value!.replace('data: ', '')) as PantallaSeguimiento).estado;
  expect(await siguiente()).toBe('confirmado');
  await pedidos.request(`/pedidos/${id}/empezar`, { method: 'POST' });
  expect(await siguiente()).toBe('en_cocina');
  await lector.cancel();
});

it('la sesión no la puede leer el código de la página', async () => {
  expect((await conPedido()).cookie).toMatch(/HttpOnly/i);
});

it('el precio lo decide el servidor: si no coincide con la pantalla, no se cobra', async () => {
  const r = await preparar().como()('/pedidos', { method: 'POST', body: JSON.stringify({ restauranteId: 'polleria', lineas: [{ platoId: 'pollo', cantidad: 2 }], totalVistoCentavos: 1 }) });
  expect([r.status, await r.json()]).toEqual([409, { mensaje: 'Los precios cambiaron. Revisa tu pedido antes de confirmar' }]);
});
