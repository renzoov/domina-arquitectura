import { describe, expect, it } from 'vitest';
import { DescuentoInvalido, NoSePuedeCancelar, PedidoVacio, TransicionNoPermitida } from '../src/dominio/errores';
import { Dinero, Pedido } from '../src/dominio/modelo';
import { DESTINO, unaLinea, unPedido } from './constructores';

describe('Pedido', () => {
  it('no se puede crear vacío', () => {
    expect(() => Pedido.crear({ id: 'p', clienteId: 'c', restauranteId: 'r', destino: DESTINO, lineas: [] })).toThrow(PedidoVacio);
  });

  // #region prueba-montos
  it('el total es subtotal + envío − descuento', () => {
    const p = unPedido({ lineas: [unaLinea(1500, 2), unaLinea(800, 1)] });
    p.fijarEnvio(Dinero.centavos(200));
    p.aplicarDescuento(Dinero.centavos(500));
    expect(p.subtotal.centavos).toBe(3_800);
    expect(p.total.centavos).toBe(3_500);
  });

  it('un descuento puede cubrir el subtotal entero, pero no un centavo más', () => {
    const p = unPedido({ lineas: [unaLinea(1000, 1)], envio: Dinero.centavos(200) });
    p.aplicarDescuento(Dinero.centavos(1_000));
    expect(p.total.centavos).toBe(200);
    expect(() => p.aplicarDescuento(Dinero.centavos(1_001))).toThrow(DescuentoInvalido);
  });
  // #endregion prueba-montos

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
