import { randomUUID } from 'node:crypto';
import { expect, it } from 'vitest';
import type { RepositorioDePedidos } from '../../src/aplicacion/puertos';
import { unPedido } from '../constructores';

// #region contrato
export function contratoRepositorioDePedidos(crear: () => Promise<RepositorioDePedidos>) {
  it('devuelve lo que se guardó', async () => {
    const repo = await crear();
    const id = randomUUID();   // en PostgreSQL los ids son uuid: 'p-9' daría error
    await repo.guardar(unPedido({ id, clienteId: randomUUID(), restauranteId: randomUUID() }));
    const leido = await repo.buscarPorId(id);
    expect(leido?.id).toBe(id);
    expect(leido?.total.centavos).toBe(3000);
  });
  it('devuelve null si no existe', async () => {
    expect(await (await crear()).buscarPorId(randomUUID())).toBeNull();
  });
  it('guarda el cambio de estado', async () => {
    const repo = await crear();
    const pedido = unPedido({ id: randomUUID(), clienteId: randomUUID(), restauranteId: randomUUID() });
    await repo.guardar(pedido);
    pedido.cancelar();
    await repo.guardar(pedido);
    expect((await repo.buscarPorId(pedido.id))?.estado).toBe('cancelado');
  });
}
// se llama con () => new RepositorioDePedidosEnMemoria() y con el de PostgreSQL
// #endregion contrato
