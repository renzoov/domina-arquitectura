import { expect, it } from 'vitest';
import { polleria, unaLinea, unPedido } from '../../pruebas/constructores';
import { catalogoEnMemoria } from '../../pruebas/dobles/puertos-simples';
import { RepositorioDePedidosEnMemoria } from '../../pruebas/dobles/repositorio-de-pedidos-en-memoria';
import { NoEsTuPedido } from './errores';
import { VerPedido } from './ver-pedido';

const caso = new VerPedido(new RepositorioDePedidosEnMemoria([unPedido({ lineas: [unaLinea(850, 2)] })]), catalogoEnMemoria([polleria()]));

it('devuelve datos planos, listos para cualquier adaptador', async () => {
  expect(await caso.ejecutar({ pedidoId: 'p-1', clienteId: 'c-1' })).toEqual({
    id: 'p-1', estado: 'pendiente', restaurante: 'Pollería Don Lucho',
    lineas: [{ plato: 'Pollo a la brasa', cantidad: 2, subtotalCentavos: 1700 }],
    totalCentavos: 1700, sePuedeCancelar: true,
  });
});

it('el pedido de otro cliente no se ve', async () => {
  await expect(caso.ejecutar({ pedidoId: 'p-1', clienteId: 'otro' })).rejects.toBeInstanceOf(NoEsTuPedido);
});
