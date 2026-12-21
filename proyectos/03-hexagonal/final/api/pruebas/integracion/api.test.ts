// La API completa contra PostgreSQL, con la aplicación armada por el arranque de verdad. Solo el reloj
// es fijo, para que la pizzería esté abierta (o cerrada) cuando la prueba lo necesita.
import { randomUUID } from 'node:crypto';
import { afterAll, describe, expect, it } from 'vitest';
import { crearAppHono } from '../../src/adaptadores/conductores/http/app-hono';
import { ejecutarCli } from '../../src/adaptadores/conductores/cli/comandos-cli-de-pedidos';
import { LA_ESQUINA, PLATOS, POLLERIA } from '../../src/adaptadores/conducidos/postgres/semilla';
import { armarAplicacion } from '../../src/arranque/armar-aplicacion';
import { leerConfig } from '../../src/arranque/configuracion';
import { DESTINO } from '../constructores';
import { RelojFijo } from '../dobles';

const deDia = armarAplicacion(leerConfig(), new RelojFijo('13:00'));
const deNoche = armarAplicacion(leerConfig(), new RelojFijo('03:00'));
afterAll(async () => { await deDia.cerrar(); await deNoche.cerrar(); });

const PIZZA = PLATOS.find((p) => p.restauranteId === LA_ESQUINA)!;
const llamar = (cliente: string, metodo: string, ruta: string, cuerpo?: unknown, aplicacion = deDia) =>
  crearAppHono(aplicacion).request(`/api${ruta}`, {
    method: metodo, headers: { 'x-cliente-id': cliente, 'content-type': 'application/json' }, body: cuerpo ? JSON.stringify(cuerpo) : undefined,
  });
const pedido = (cantidad = 2) => ({ restauranteId: LA_ESQUINA, platos: [{ platoId: PIZZA.id, cantidad }], destino: DESTINO });

describe('pedidos', () => {
  it('hace un pedido, lo ve, lo cancela y lo lista', async () => {
    const ana = randomUUID();
    const creado = await llamar(ana, 'POST', '/pedidos', pedido());
    expect(creado.status).toBe(201);
    const { pedidoId, totalCentavos } = await creado.json();
    expect(totalCentavos).toBe(2 * PIZZA.precioCentavos);

    const visto = await (await llamar(ana, 'GET', `/pedidos/${pedidoId}`)).json();
    expect(visto).toMatchObject({ estado: 'pendiente', total: 'US$ 24.00', mostrarCancelar: true });
    expect(visto.llegada).toMatch(/^Llega en \d+ a \d+ min/);

    expect((await llamar(ana, 'DELETE', `/pedidos/${pedidoId}`)).status).toBe(204);
    expect(await (await llamar(ana, 'GET', '/pedidos')).json())
      .toMatchObject([{ id: pedidoId, estado: 'cancelado', restaurante: 'Pizzería La Esquina' }]);
  });

  it('lo que se pide por la web se puede cancelar por la línea de comandos', async () => {
    const ana = randomUUID();
    const { pedidoId } = await (await llamar(ana, 'POST', '/pedidos', pedido())).json();
    expect(await ejecutarCli(['cancelar', pedidoId, '--cliente', ana], deDia.gestionar)).toBe(0);
    expect((await (await llamar(ana, 'GET', `/pedidos/${pedidoId}`)).json()).estado).toBe('cancelado');
  });

  it('responde 409 si la pizzería está cerrada, 422 si no llega al mínimo y 404 con el pedido de otro', async () => {
    const ana = randomUUID();
    expect((await llamar(ana, 'POST', '/pedidos', pedido(), deNoche)).status).toBe(409);
    expect((await llamar(ana, 'POST', '/pedidos', pedido(1))).status).toBe(422);
    const { pedidoId } = await (await llamar(ana, 'POST', '/pedidos', pedido())).json();
    expect((await llamar(randomUUID(), 'GET', `/pedidos/${pedidoId}`)).status).toBe(404);
  });

  it('lista del más reciente al más antiguo', async () => {
    const ana = randomUUID();
    const ids: string[] = [];
    for (let i = 0; i < 3; i++) ids.unshift((await (await llamar(ana, 'POST', '/pedidos', pedido())).json()).pedidoId);
    const lista = await (await llamar(ana, 'GET', '/pedidos')).json();
    expect(lista.map((p: { id: string }) => p.id)).toEqual(ids);
  });
});

it('lista los restaurantes y devuelve el menú de uno', async () => {
  const cliente = randomUUID();
  const lista = await (await llamar(cliente, 'GET', '/restaurantes')).json();
  expect(lista.map((r: { id: string }) => r.id)).toEqual(expect.arrayContaining([POLLERIA, LA_ESQUINA]));
  expect((await (await llamar(cliente, 'GET', `/restaurantes/${LA_ESQUINA}`)).json()).menu).toHaveLength(2);
});
