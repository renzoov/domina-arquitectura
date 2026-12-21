import { randomUUID } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { comoCliente, ENVIO, prepararApp } from '../../../../pruebas/probar';

const { pedir, sembrar } = prepararApp();
const aplicar = (pedidoId: string, clienteId: string, codigo: string) => pedir('POST', `/pedidos/${pedidoId}/cupon`, comoCliente(clienteId), { codigo });

// #region prueba-cupon
describe('aplicar un cupón', () => {
  it('descuenta y registra el uso', async () => {
    const { pedidoId, clienteId } = await sembrar.pedido({ subtotalCentavos: 2_500 });
    const codigo = await sembrar.cupon({ descuentoCentavos: 500 });

    const r = await aplicar(pedidoId, clienteId, codigo.toLowerCase());

    expect(r.status).toBe(200);
    expect(await r.json()).toEqual({ totalCentavos: 2_000 + ENVIO });
    expect(await sembrar.usosDe(codigo, clienteId)).toBe(1);
  });

  it('responde 422 si el cliente ya lo usó', async () => {
    const codigo = await sembrar.cupon();
    const primero = await sembrar.pedido();
    const segundo = await sembrar.pedido({ clienteId: primero.clienteId });
    await aplicar(primero.pedidoId, primero.clienteId, codigo);

    const r = await aplicar(segundo.pedidoId, segundo.clienteId, codigo);

    expect(r.status).toBe(422);
    expect(await r.json()).toEqual({ error: 'cupon_rechazado', mensaje: 'Ya usaste este cupón' });
  });

  it('dos a la vez, en dos pedidos: solo uno se queda con el descuento', async () => {
    const codigo = await sembrar.cupon();
    const uno = await sembrar.pedido();
    const dos = await sembrar.pedido({ clienteId: uno.clienteId });
    const estados = await Promise.all([uno, dos].map(async (p) => (await aplicar(p.pedidoId, p.clienteId, codigo)).status));
    expect(estados.sort()).toEqual([200, 422]);
  });

  it('el pedido de otro no existe', async () => {
    const { pedidoId } = await sembrar.pedido();
    expect((await aplicar(pedidoId, randomUUID(), await sembrar.cupon())).status).toBe(404);
  });
});
// #endregion prueba-cupon

it('dos cupones a la vez en el mismo pedido: el segundo encuentra que cambió, o que ya tiene uno', async () => {
  const { pedidoId, clienteId } = await sembrar.pedido();
  const codigos = [await sembrar.cupon(), await sembrar.cupon()];
  const estados = await Promise.all(codigos.map(async (c) => (await aplicar(pedidoId, clienteId, c)).status));
  expect(estados.filter((e) => e === 200)).toHaveLength(1);
  expect((await sembrar.usosDe(codigos[0]!, clienteId)) + (await sembrar.usosDe(codigos[1]!, clienteId))).toBe(1);
});
