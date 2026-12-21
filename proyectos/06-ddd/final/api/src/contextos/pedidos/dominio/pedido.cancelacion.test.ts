import { Dinero } from '@pedidos/compartido';
import { describe, expect, it } from 'vitest';
import { NoSePuedeCancelar, TransicionInvalida } from './errores';
import { ahora, unPedido } from './pruebas/constructores';

// #region prueba-cancelacion
describe('cancelar un pedido', () => {
  it('pendiente y sin pagar: se cancela, sin reembolso ni aviso', () => {
    const pedido = unPedido().construir();
    pedido.cancelar('me arrepentí', ahora);
    expect(pedido.extraerEventos()).toEqual([expect.objectContaining({ tipo: 'PedidoCancelado', reembolsar: Dinero.cero(), avisarRestaurante: false })]);
  });

  it('aceptado: se cancela, reembolsa lo pagado y avisa al restaurante', () => {
    const pedido = unPedido().enEstado('aceptado').pagado(Dinero.dolares(22)).construir();
    pedido.cancelar('me arrepentí', ahora);
    expect(pedido.estado).toBe('cancelado');
    expect(pedido.extraerEventos()).toEqual([expect.objectContaining({ tipo: 'PedidoCancelado', reembolsar: Dinero.dolares(22), avisarRestaurante: true })]);
  });

  it('en cocina: no se cancela, y dice por qué', () => {
    const pedido = unPedido().enEstado('en_cocina').construir();
    expect(() => pedido.cancelar('tarde', ahora)).toThrow(new NoSePuedeCancelar('comanda_en_preparacion'));
    expect(pedido.extraerEventos()).toEqual([]);
  });

  it.each(['entregado', 'rechazado', 'cancelado'] as const)('%s: no se cancela', (estado) => {
    expect(() => unPedido().enEstado(estado).construir().cancelar('tarde', ahora)).toThrow(NoSePuedeCancelar);
  });
});
// #endregion prueba-cancelacion

describe('el pago', () => {
  it('si llega cuando el pedido ya se canceló, pide devolverlo', () => {
    const pedido = unPedido().enEstado('cancelado').construir();
    pedido.registrarPago(Dinero.dolares(22), ahora);
    expect(pedido.extraerEventos()).toEqual([expect.objectContaining({ tipo: 'PagoTardio', reembolsar: Dinero.dolares(22) })]);
  });
  it('el mismo aviso dos veces no cambia nada', () => {
    const pedido = unPedido().enEstado('cancelado').pagado(Dinero.dolares(22)).construir();
    pedido.registrarPago(Dinero.dolares(22), ahora);
    expect(pedido.extraerEventos()).toEqual([]);
  });
});

it('sigue su camino: aceptado, en cocina, entregado; y no se salta pasos', () => {
  const pedido = unPedido().construir();
  expect(() => pedido.entrarACocina()).toThrow(TransicionInvalida);
  pedido.aceptar(ahora);
  pedido.entrarACocina();
  pedido.marcarEntregado();
  expect(pedido.estado).toBe('entregado');
  expect(() => pedido.rechazar('cerrado', ahora)).toThrow(TransicionInvalida);
});
