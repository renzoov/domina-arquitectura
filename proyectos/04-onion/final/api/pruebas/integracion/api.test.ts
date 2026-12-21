// El camino completo, armado por la composición de verdad. Solo el reloj es fijo.
import { randomUUID } from 'node:crypto';
import { afterAll, expect, it } from 'vitest';
import { RelojFijo } from '../../../packages/nucleo/pruebas/dobles';
import { componer } from '../../src/componer';
import { leerConfig } from '../../src/configuracion';
import { LA_ESQUINA, PLATOS } from '../../src/infraestructura/semilla';
import { crearAppHono } from '../../src/interfaz/app-hono';

const servicios = componer(leerConfig(), new RelojFijo('2027-01-10', '13:00'));
afterAll(() => servicios.cerrar());
const app = crearAppHono(servicios);
const PIZZA = PLATOS.find((p) => p.restauranteId === LA_ESQUINA)!;   // US$ 12.00
const llamar = (cliente: string, metodo: string, ruta: string, cuerpo?: unknown) =>
  app.request(`/api${ruta}`, { method: metodo, headers: { 'x-cliente-id': cliente }, body: cuerpo ? JSON.stringify(cuerpo) : undefined });
const pedido = (cupon?: string, cantidad = 2) =>
  ({ restauranteId: LA_ESQUINA, platos: [{ platoId: PIZZA.id, cantidad }], destino: { latitud: -12.1191, longitud: -77.0311 }, cupon });

it('cotiza, pide con cupón, lo ve, lo cancela y lo lista', async () => {
  const ana = randomUUID();
  const cotizacion = await (await llamar(ana, 'POST', '/cotizaciones', pedido('HOLA5'))).json();
  expect(cotizacion).toEqual({ subtotalCentavos: 2400, envioCentavos: 200, descuentoCentavos: 500, totalCentavos: 2100 });

  const creado = await llamar(ana, 'POST', '/pedidos', pedido('HOLA5'));
  expect(creado.status).toBe(201);
  const { pedidoId, totalCentavos } = await creado.json();
  expect(totalCentavos).toBe(cotizacion.totalCentavos);

  expect(await (await llamar(ana, 'GET', `/pedidos/${pedidoId}`)).json())
    .toMatchObject({ total: 'US$ 21.00', cargos: ['Envío: US$ 2.00', 'Cupón: −US$ 5.00'], mostrarCancelar: true });
  expect((await llamar(ana, 'DELETE', `/pedidos/${pedidoId}`)).status).toBe(204);
  expect(await (await llamar(ana, 'GET', '/pedidos')).json()).toMatchObject([{ id: pedidoId, estado: 'cancelado', totalCentavos: 2100 }]);
});

it('dos pedidos a la vez con el mismo cupón: solo uno lo gasta, y el otro no queda guardado', async () => {
  const ana = randomUUID();
  const respuestas = await Promise.all([llamar(ana, 'POST', '/pedidos', pedido('HOLA5')), llamar(ana, 'POST', '/pedidos', pedido('HOLA5'))]);
  expect(respuestas.map((r) => r.status).sort()).toEqual([201, 422]);
  expect(await (await llamar(ana, 'GET', '/pedidos')).json()).toHaveLength(1);
});

it('dice por qué un cupón no sirve, y no muestra el pedido de otro', async () => {
  const ana = randomUUID();
  expect(await (await llamar(ana, 'POST', '/pedidos', pedido('VERANO'))).json()).toEqual({ error: 'cupon_rechazado', mensaje: 'El cupón venció' });
  const { pedidoId } = await (await llamar(ana, 'POST', '/pedidos', pedido(undefined, 3))).json();
  expect((await llamar(randomUUID(), 'GET', `/pedidos/${pedidoId}`)).status).toBe(404);
  expect((await (await llamar(ana, 'GET', `/pedidos/${pedidoId}`)).json()).cargos).toEqual(['Envío gratis']);   // US$ 36.00
});
