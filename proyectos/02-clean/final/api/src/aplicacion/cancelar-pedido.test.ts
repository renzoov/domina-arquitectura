import { describe, expect, it } from 'vitest';
import { unPedido } from '../../pruebas/constructores';
import { NotificadorQueAnota } from '../../pruebas/dobles/notificador-que-anota';
import { RepositorioDePedidosEnMemoria } from '../../pruebas/dobles/repositorio-de-pedidos-en-memoria';
import { NoSePuedeCancelar } from '../dominio/errores';
import { CancelarPedido } from './cancelar-pedido';
import { NoEsTuPedido, PedidoNoEncontrado } from './errores';

// #region prueba-cancelar
describe('CancelarPedido', () => {
  it('cancela un pedido pendiente y avisa', async () => {
    const repo = new RepositorioDePedidosEnMemoria([unPedido({ id: 'p-1', clienteId: 'c-1' })]);
    const avisos = new NotificadorQueAnota();
    await new CancelarPedido(repo, avisos).ejecutar({ pedidoId: 'p-1', clienteId: 'c-1' });
    expect((await repo.buscarPorId('p-1'))?.estado).toBe('cancelado');
    expect(avisos.enviados).toHaveLength(1);
  });

  it('no cancela un pedido en cocina', async () => {
    const repo = new RepositorioDePedidosEnMemoria([unPedido({ estado: 'en_cocina' })]);
    await expect(new CancelarPedido(repo, new NotificadorQueAnota()).ejecutar({ pedidoId: 'p-1', clienteId: 'c-1' }))
      .rejects.toBeInstanceOf(NoSePuedeCancelar);
  });

  it('no cancela el pedido de otro cliente', async () => {
    const repo = new RepositorioDePedidosEnMemoria([unPedido()]);
    await expect(new CancelarPedido(repo, new NotificadorQueAnota()).ejecutar({ pedidoId: 'p-1', clienteId: 'otro' }))
      .rejects.toBeInstanceOf(NoEsTuPedido);
  });

  it('avisa si el pedido no existe', async () => {
    await expect(new CancelarPedido(new RepositorioDePedidosEnMemoria(), new NotificadorQueAnota()).ejecutar({ pedidoId: 'p-9', clienteId: 'c-1' }))
      .rejects.toBeInstanceOf(PedidoNoEncontrado);
  });
});
// #endregion prueba-cancelar
