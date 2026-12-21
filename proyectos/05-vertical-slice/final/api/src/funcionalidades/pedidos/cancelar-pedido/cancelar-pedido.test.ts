import { randomUUID } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { comoCliente, prepararApp } from '../../../../pruebas/probar';

const { pedir, sembrar, avisos } = prepararApp();

// #region prueba-cancelar
describe('cancelar un pedido', () => {
  it('no cancela un pedido en cocina', async () => {
    const { pedidoId, clienteId } = await sembrar.pedido({ estado: 'en_cocina' });
    const r = await pedir('DELETE', `/pedidos/${pedidoId}`, comoCliente(clienteId));
    expect(r.status).toBe(409);
    expect(await r.json()).toMatchObject({ error: 'no_se_puede_cancelar' });
  });

  it('cancelar dos veces no molesta: 204 las dos, y un solo aviso', async () => {
    const { pedidoId, clienteId } = await sembrar.pedido();
    expect((await pedir('DELETE', `/pedidos/${pedidoId}`, comoCliente(clienteId))).status).toBe(204);
    expect((await pedir('DELETE', `/pedidos/${pedidoId}`, comoCliente(clienteId))).status).toBe(204);
    expect(avisos.filter((a) => a === `cancelado ${pedidoId}`)).toHaveLength(1);
  });

  it('el pedido de otro no existe', async () => {
    const { pedidoId } = await sembrar.pedido();
    expect((await pedir('DELETE', `/pedidos/${pedidoId}`, comoCliente(randomUUID()))).status).toBe(404);
  });
});
// #endregion prueba-cancelar
