import { randomUUID } from 'node:crypto';
import { expect, it } from 'vitest';
import { comoCliente, prepararApp } from '../../../../pruebas/probar';

const { pedir, sembrar } = prepararApp();

it('muestra el pedido y cuánto falta', async () => {
  const { pedidoId, clienteId } = await sembrar.pedido({ creadoEn: new Date('2027-01-10T17:50Z') });   // hace 10 minutos
  expect(await (await pedir('GET', `/pedidos/${pedidoId}`, comoCliente(clienteId))).json()).toEqual({
    id: pedidoId, estado: 'pendiente', restaurante: 'Pizzería La Esquina', lineas: [{ nombre: 'Pizza margarita', cantidad: 1 }],
    envioCentavos: 200, descuentoCentavos: 0, totalCentavos: 2_700, sePuedeModificar: true, estimadoMin: 25 + 20 - 10,
  });
});

it('un pedido cancelado ya no tiene hora, y el de otro no se ve', async () => {
  const { pedidoId, clienteId } = await sembrar.pedido({ estado: 'cancelado' });
  expect(await (await pedir('GET', `/pedidos/${pedidoId}`, comoCliente(clienteId))).json()).toMatchObject({ estimadoMin: null, sePuedeModificar: false });
  expect((await pedir('GET', `/pedidos/${pedidoId}`, comoCliente(randomUUID()))).status).toBe(404);
});
