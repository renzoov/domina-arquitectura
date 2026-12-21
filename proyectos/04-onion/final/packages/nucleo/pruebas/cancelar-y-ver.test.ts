import { describe, expect, it } from 'vitest';
import { NoSePuedeCancelar, PedidoNoEncontrado } from '../src/dominio/errores';
import { unaPeticion, unPedido } from './constructores';
import { DistanciasFijas } from './dobles';
import { prepararNucleo } from './preparar';

describe('CancelarPedido', () => {
  it('guarda el cambio y avisa al restaurante', async () => {
    const { realizar, cancelar, pedidos, notificador } = prepararNucleo();
    const { pedidoId } = await realizar.ejecutar(unaPeticion());
    await cancelar.ejecutar({ pedidoId, clienteId: 'c-1' });
    expect((await pedidos.buscarPorId(pedidoId))?.estado).toBe('cancelado');
    expect(notificador.cancelaciones).toEqual([pedidoId]);
  });

  it('no cancela en cocina, ni el pedido de otro cliente', async () => {
    const { cancelar, pedidos } = prepararNucleo();
    await pedidos.guardar(unPedido({ id: 'p-7', estado: 'en_cocina' }));
    await expect(cancelar.ejecutar({ pedidoId: 'p-7', clienteId: 'c-1' })).rejects.toThrow(NoSePuedeCancelar);
    await expect(cancelar.ejecutar({ pedidoId: 'p-7', clienteId: 'otro' })).rejects.toThrow(PedidoNoEncontrado);
  });
});

describe('VerPedido', () => {
  it('estima la llegada con la preparación y la distancia', async () => {
    const { realizar, ver } = prepararNucleo({ distancias: new DistanciasFijas(3) });
    const { pedidoId } = await realizar.ejecutar(unaPeticion());
    expect(await ver.ejecutar({ pedidoId, clienteId: 'c-1' })).toMatchObject({ envioCentavos: 450, llegada: { minimo: 35, maximo: 50 } });
  });

  it('si los mapas están caídos, el pedido se ve igual, sin la hora', async () => {
    const { realizar, ver, distancias } = prepararNucleo();
    const { pedidoId } = await realizar.ejecutar(unaPeticion());
    distancias.caer();
    expect(await ver.ejecutar({ pedidoId, clienteId: 'c-1' })).toMatchObject({ estado: 'pendiente', llegada: null });
  });
});
