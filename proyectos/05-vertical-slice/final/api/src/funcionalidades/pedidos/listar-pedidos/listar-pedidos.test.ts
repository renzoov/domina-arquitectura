import { randomUUID } from 'node:crypto';
import { expect, it } from 'vitest';
import { comoCliente, prepararApp } from '../../../../pruebas/probar';

const { pedir, sembrar } = prepararApp();

it('pagina de 20 en 20, del más reciente al más antiguo', async () => {
  const clienteId = randomUUID();
  const { restauranteId } = await sembrar.restaurante();
  const ids: string[] = [];
  for (let i = 0; i < 21; i++) ids.unshift((await sembrar.pedido({ clienteId, restauranteId, creadoEn: new Date(Date.UTC(2027, 0, 1, i)) })).pedidoId);

  const primera = await (await pedir('GET', '/pedidos', comoCliente(clienteId))).json();
  expect(primera.pedidos.map((p: { id: string }) => p.id)).toEqual(ids.slice(0, 20));
  expect(primera.siguiente).toBe(1);
  const segunda = await (await pedir('GET', '/pedidos?pagina=1', comoCliente(clienteId))).json();
  expect(segunda).toMatchObject({ pedidos: [{ id: ids[20] }] });
  expect(segunda.siguiente).toBeUndefined();
});

it('filtra por fechas, y no acepta filtros sin sentido', async () => {
  const { clienteId } = await sembrar.pedido({ creadoEn: new Date('2027-01-05T00:00Z') });
  const contar = async (q: string) => (await (await pedir('GET', `/pedidos?${q}`, comoCliente(clienteId))).json()).pedidos.length;
  expect(await contar('desde=2027-01-04T00:00:00Z&hasta=2027-01-06T00:00:00Z')).toBe(1);
  expect(await contar('desde=2027-01-06T00:00:00Z')).toBe(0);
  expect((await pedir('GET', '/pedidos?pagina=-1', comoCliente(clienteId))).status).toBe(400);
});
