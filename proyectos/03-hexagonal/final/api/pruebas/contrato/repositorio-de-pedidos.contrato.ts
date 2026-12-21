import { randomUUID } from 'node:crypto';
import { expect, it } from 'vitest';
import type { RepositorioDePedidos } from '../../src/aplicacion/puertos/salida/repositorio-de-pedidos';
import { unPedido } from '../constructores';

/** Un pedido con ids uuid: los que acepta PostgreSQL. */
const nuevo = () => unPedido({ id: randomUUID(), clienteId: randomUUID(), restauranteId: randomUUID() });

// #region contrato
export function contratoRepositorioDePedidos(crear: () => RepositorioDePedidos) {
  it('devuelve lo que se guardó', async () => {
    const repo = crear();
    const pedido = nuevo();
    await repo.guardar(pedido);
    expect(await repo.buscarPorId(pedido.id)).toEqual(pedido);
  });
  it('devuelve null si el pedido no existe', async () => {
    expect(await crear().buscarPorId(randomUUID())).toBeNull();
  });
  it('guarda una copia: cambiar el objeto sin guardar no cambia lo guardado', async () => {
    const repo = crear();
    const pedido = nuevo();
    await repo.guardar(pedido);
    pedido.cancelar();
    expect((await repo.buscarPorId(pedido.id))!.estado).toBe('pendiente');
    await repo.guardar(pedido);
    expect((await repo.buscarPorId(pedido.id))!.estado).toBe('cancelado');
  });
}
// #endregion contrato
