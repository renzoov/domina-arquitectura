import { expect, it } from 'vitest';
import { escenario, prepararSistema } from './probar';

const sistema = prepararSistema();
const { pedir, despachar, correos } = sistema;

// #region recorrido
it('un pedido llega a la puerta del cliente, y las dos pantallas lo cuentan a su manera', async () => {
  const e = await escenario(sistema);
  const { pedidoId: id } = await (await e.realizar({ notas: 'sin cebolla' })).json() as { pedidoId: string };
  await e.pagar(id);
  expect(await e.pantalla()).toEqual([]);                      // pagado, pero el restaurante todavía no aceptó
  await e.aceptar(id);
  await despachar();
  const [comanda] = await e.pantalla();
  expect(comanda).toMatchObject({ pedidoId: id, estado: 'pendiente', platos: ['2× Pizza'], notas: 'sin cebolla', repartidor: null });

  await e.cocinar(comanda!.comandaId, 'aceptar', 'iniciar', 'lista');
  expect(await e.pantalla()).toMatchObject([{ estado: 'lista', repartidor: 'Rosa' }]);       // la cocina: cómo está ahora
  await pedir('POST', `/reparto/entregas/${id}/completar`, e.restaurante);
  await despachar();

  expect(await e.pantalla()).toEqual([]);
  const seguimiento = await e.ver(id);                                                        // el cliente: todo el recorrido
  expect(seguimiento.pasos.map((p) => p.nombre)).toEqual(['recibido', 'aceptado', 'en_cocina', 'listo', 'en_camino', 'entregado']);
  expect(seguimiento).toMatchObject({ pago: 'pagado', repartidor: 'Rosa', estimadoPara: '2026-12-14T18:40:00.000Z' });
  expect(correos.filter((c) => c.clienteId === e.clienteId).map((c) => c.texto)).toEqual(['Tu pedido fue aceptado', 'Rosa va en camino', '¡Buen provecho!']);
});
// #endregion recorrido

it('si el pago se rechaza, no hay comanda, y se puede probar con otra tarjeta', async () => {
  const e = await escenario(sistema);
  const id = await e.nuevoPedido();
  await e.aceptar(id);
  await e.pagar(id, false);
  expect(await e.ver(id)).toMatchObject({ pago: 'rechazado' });
  expect(await e.pantalla()).toEqual([]);
  await e.pagar(id);
  expect(await e.ver(id)).toMatchObject({ pago: 'pagado' });
  expect(await e.pantalla()).toHaveLength(1);
});

it('al cancelar uno pagado se devuelve el dinero una vez, y la cocina lo descarta', async () => {
  const e = await escenario(sistema);
  const id = await e.nuevoPedido();
  await e.aceptar(id);
  const intento = await e.pagar(id);
  expect((await pedir('DELETE', `/pedidos/${id}`, e.cliente)).status).toBe(204);
  await despachar();
  await sistema.db.execute(`update pedidos.outbox set publicado_en = null where evento->>'pedidoId' = '${id}'`);      // se repite todo
  await despachar();
  expect(e.reembolsado(intento)).toEqual([2_200]);
  expect(await e.pantalla()).toEqual([]);
  expect(await e.ver(id)).toMatchObject({ cierre: 'cancelado' });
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
