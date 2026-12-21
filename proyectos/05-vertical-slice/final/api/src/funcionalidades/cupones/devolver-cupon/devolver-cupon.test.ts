import { expect, it } from 'vitest';
import { comoCliente, prepararApp } from '../../../../pruebas/probar';

const { pedir, sembrar } = prepararApp();

// #region prueba-devolver
it('al cancelar el pedido, el cupón se puede volver a usar', async () => {
  const codigo = await sembrar.cupon();
  const { pedidoId, clienteId } = await sembrar.pedido();
  const ana = comoCliente(clienteId);
  await pedir('POST', `/pedidos/${pedidoId}/cupon`, ana, { codigo });

  await pedir('DELETE', `/pedidos/${pedidoId}`, ana);

  const otro = await sembrar.pedido({ clienteId });
  expect((await pedir('POST', `/pedidos/${otro.pedidoId}/cupon`, ana, { codigo })).status).toBe(200);
});
// #endregion prueba-devolver
