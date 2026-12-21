import { randomUUID } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { comoCliente, prepararApp } from '../../../../pruebas/probar';
import { DistanciaNoDisponible } from '../../../dominio/errores';

const { pedir, sembrar, avisos } = prepararApp();
const DIRECCION = { latitud: -12.12, longitud: -77.03 };

describe('realizar un pedido', () => {
  it('cobra el envío, lo guarda y avisa', async () => {
    const { restauranteId, platoId } = await sembrar.restaurante();
    const ana = comoCliente(randomUUID());
    const r = await pedir('POST', '/pedidos', ana, { restauranteId, platos: [{ platoId, cantidad: 2 }], direccion: DIRECCION });
    expect(r.status).toBe(201);
    const { pedidoId, ...montos } = await r.json();
    expect(montos).toEqual({ envioCentavos: 200, totalCentavos: 2_600 });
    expect(await (await pedir('GET', `/pedidos/${pedidoId}`, ana)).json()).toMatchObject({ totalCentavos: 2_600, lineas: [{ nombre: 'Pizza margarita', cantidad: 2 }] });
    expect(avisos).toContain(`nuevo ${pedidoId}`);
  });

  it('el cliente y el precio no salen del cuerpo', async () => {
    const { restauranteId, platoId } = await sembrar.restaurante();
    const ana = randomUUID(), otro = randomUUID();
    const r = await pedir('POST', '/pedidos', comoCliente(ana), {
      clienteId: otro, totalCentavos: 1, restauranteId, platos: [{ platoId, cantidad: 2, precioCentavos: 1 }], direccion: DIRECCION,
    });
    const { pedidoId, totalCentavos } = await r.json();
    expect(totalCentavos).toBe(2_600);
    expect((await pedir('GET', `/pedidos/${pedidoId}`, comoCliente(otro))).status).toBe(404);
  });

  it.each([
    ['cerrado', { abre: 18 * 60 }, 2, 409, 'restaurante_cerrado'],
    ['bajo el mínimo', {}, 1, 422, 'no_llega_al_minimo'],
  ])('%s: lo rechaza y dice por qué', async (_caso, cambios, cantidad, estado, error) => {
    const { restauranteId, platoId } = await sembrar.restaurante(cambios);
    const r = await pedir('POST', '/pedidos', comoCliente(randomUUID()), { restauranteId, platos: [{ platoId, cantidad }], direccion: DIRECCION });
    expect(r.status).toBe(estado);
    expect(await r.json()).toMatchObject({ error });
  });

  it('responde 400 a lo mal formado y 401 sin cliente', async () => {
    expect((await pedir('POST', '/pedidos', comoCliente(randomUUID()), { platos: [] })).status).toBe(400);
    expect((await pedir('POST', '/pedidos', {}, {})).status).toBe(401);
  });
});

it('sin distancia no hay precio: 503, y no queda ningún pedido', async () => {
  const sinMapas = prepararApp({ distancias: { entre: async () => { throw new DistanciaNoDisponible(); } } });
  const { restauranteId, platoId } = await sembrar.restaurante();
  const ana = comoCliente(randomUUID());
  expect((await sinMapas.pedir('POST', '/pedidos', ana, { restauranteId, platos: [{ platoId, cantidad: 2 }], direccion: DIRECCION })).status).toBe(503);
  expect((await (await pedir('GET', '/pedidos', ana)).json()).pedidos).toEqual([]);
});
