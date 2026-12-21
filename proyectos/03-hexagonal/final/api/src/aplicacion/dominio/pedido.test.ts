import { describe, expect, it } from 'vitest';
import { DESTINO, unaLinea, unPedido } from '../../../pruebas/constructores';
import { NoSePuedeCancelar, PedidoVacio, TransicionNoPermitida } from './errores';
import { Pedido } from './pedido';

// #region prueba-pedido
describe('Pedido', () => {
  it('no se puede crear vacío', () => {
    expect(() => Pedido.crear({ id: 'p', clienteId: 'c', restauranteId: 'r', destino: DESTINO, lineas: [] })).toThrow(PedidoVacio);
  });

  it('el total es la suma de las líneas', () => {
    const p = unPedido({ lineas: [unaLinea(1500, 2), unaLinea(800, 1)] });
    expect(p.total.centavos).toBe(3800);
  });

  it.each(['en_cocina', 'en_camino', 'entregado', 'cancelado'] as const)('no se cancela si está %s', (estado) => {
    expect(() => unPedido({ estado }).cancelar()).toThrow(NoSePuedeCancelar);
  });

  it('pasa de pendiente a cocina, pero no salta a entregado', () => {
    const p = unPedido();
    p.pasarACocina();
    expect(p.estado).toBe('en_cocina');
    expect(() => p.entregar()).toThrow(TransicionNoPermitida);
  });
});
// #endregion prueba-pedido
