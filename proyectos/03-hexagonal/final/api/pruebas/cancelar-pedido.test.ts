import { describe, expect, it } from 'vitest';
import { NoSePuedeCancelar, PedidoNoEncontrado } from '../src/aplicacion/dominio/errores';
import { unPedidoValido } from './constructores';
import { prepararAplicacion } from './preparar';

// #region prueba-cancelar
describe('Cancelar un pedido', () => {
  it('avisa al restaurante cuando el pedido está pendiente', async () => {
    const { gestionar, notificador } = prepararAplicacion();
    const { pedidoId } = await gestionar.realizar(unPedidoValido());

    await gestionar.cancelar(pedidoId, 'c-1');

    expect(notificador.cancelaciones).toEqual([pedidoId]);
  });

  it('no deja cancelar un pedido en cocina', async () => {
    const { gestionar, pedidos } = prepararAplicacion();
    const { pedidoId } = await gestionar.realizar(unPedidoValido());
    await pedidos.marcarEnCocina(pedidoId);   // ayuda del doble en memoria

    await expect(gestionar.cancelar(pedidoId, 'c-1')).rejects.toThrow(NoSePuedeCancelar);
  });
});
// #endregion prueba-cancelar

it('el pedido de otro cliente no existe, y sigue pendiente', async () => {
  const { gestionar, pedidos } = prepararAplicacion();
  const { pedidoId } = await gestionar.realizar(unPedidoValido());
  await expect(gestionar.cancelar(pedidoId, 'otro')).rejects.toThrow(PedidoNoEncontrado);
  expect((await pedidos.buscarPorId(pedidoId))?.estado).toBe('pendiente');
});
