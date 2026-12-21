import { expect, it } from 'vitest';
import { escenario, prepararSistema } from './probar';

const sistema = prepararSistema();
const { pedir, despachar, correos } = sistema;

// #region recorrido
it('un pedido llega a la puerta del cliente', async () => {
  const e = await escenario(sistema);
  const id = await e.nuevoPedido();
  await e.pagar(id);
  expect(await e.comandas()).toEqual([]);                      // pagado, pero el restaurante todavía no aceptó

  await e.aceptar(id);
  await despachar();
  expect(await e.comandas()).toEqual([{ pedidoId: id, estado: 'pendiente', lineas: [{ platoId: e.platoId, nombre: 'Pizza', cantidad: 2 }] }]);

  await pedir('POST', `/cocina/comandas/${id}/empezar`, e.restaurante);
  await despachar();
  expect(await e.ver(id)).toMatchObject({ estado: 'en_cocina', pago: 'pagado', entrega: null });

  await pedir('POST', `/cocina/comandas/${id}/lista`, e.restaurante);
  await despachar();
  expect(await e.ver(id)).toMatchObject({ entrega: 'en_camino', repartidor: 'Rosa' });

  await pedir('POST', `/reparto/entregas/${id}/completar`, e.restaurante);
  await despachar();
  expect(await e.ver(id)).toMatchObject({ estado: 'entregado', entrega: 'entregado' });
  expect(correos.filter((c) => c.clienteId === e.clienteId).map((c) => c.texto)).toEqual(['Tu pedido fue aceptado', 'Rosa va en camino', '¡Buen provecho!']);
});
// #endregion recorrido

it('si el pago se rechaza, no hay comanda, y se puede probar con otra tarjeta', async () => {
  const e = await escenario(sistema);
  const id = await e.nuevoPedido();
  await e.aceptar(id);
  await e.pagar(id, false);
  expect(await e.ver(id)).toMatchObject({ estado: 'aceptado', pago: 'rechazado' });
  expect(await e.comandas()).toEqual([]);
  await e.pagar(id);
  expect(await e.ver(id)).toMatchObject({ pago: 'pagado' });
  expect(await e.comandas()).toHaveLength(1);
});

it('al cancelar uno pagado se devuelve el dinero una vez, y la cocina lo descarta', async () => {
  const e = await escenario(sistema);
  const id = await e.nuevoPedido();
  await e.aceptar(id);
  const intento = await e.pagar(id);
  expect((await pedir('DELETE', `/pedidos/${id}`, e.cliente)).status).toBe(204);
  await sistema.db.execute(`update pedidos.outbox set publicado_en = null where evento->>'pedidoId' = '${id}'`);      // se repite todo
  await despachar();
  expect(e.reembolsado(intento)).toEqual([2_200]);
  expect(await e.comandas()).toEqual([]);
});

it('si se cancela mientras la pasarela responde, el pago que llega tarde se devuelve', async () => {
  const e = await escenario(sistema);
  const id = await e.nuevoPedido();
  const { intentoId } = await (await pedir('POST', `/pedidos/${id}/pagar`, e.cliente)).json() as { intentoId: string };
  await pedir('DELETE', `/pedidos/${id}`, e.cliente);
  await sistema.webhook(JSON.stringify({ reference: intentoId, status: 'approved' }));
  await despachar();
  expect(e.reembolsado(intentoId)).toEqual([2_200]);
});
