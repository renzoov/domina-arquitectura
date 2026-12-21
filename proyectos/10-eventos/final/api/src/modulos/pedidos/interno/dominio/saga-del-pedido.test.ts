import { describe, expect, it } from 'vitest';
import { avanzar, nuevaSaga, type Noticia } from './saga-del-pedido';

const ahora = new Date('2026-12-14T18:00Z');

// #region prueba-saga
/** Cuenta una historia y devuelve cómo terminó y qué se fue pidiendo. */
function contar(...noticias: Noticia[]) {
  const pedidos: string[] = [];
  let saga = nuevaSaga('p-42', ahora);
  for (const n of noticias) {
    const r = avanzar(saga, n, ahora);
    saga = r.saga;
    if (r.pide) pedidos.push(r.pide);
  }
  return { paso: saga.paso, pidio: pedidos };
}

describe('la saga del pedido', () => {
  it('si todo sale bien, solo mira', () => expect(contar('PagoConfirmado', 'EntregaCompletada')).toEqual({ paso: 'terminada', pidio: [] }));
  it('cancelar uno pagado: primero la comanda, después el dinero', () =>
    expect(contar('PagoConfirmado', 'CancelacionPedida', 'ComandaAnulada', 'ReembolsoHecho')).toEqual({ paso: 'cancelada', pidio: ['AnularComanda', 'Reembolsar'] }));
  it('si la cocina ya empezó, no se devuelve nada y el pedido sigue', () =>
    expect(contar('PagoConfirmado', 'CancelacionPedida', 'AnulacionRechazada', 'EntregaCompletada')).toEqual({ paso: 'terminada', pidio: ['AnularComanda'] }));
  it('cancelar sin pagar no pide nada; si el pago aparece después, se devuelve', () => {
    expect(contar('PedidoCancelado')).toEqual({ paso: 'cancelada', pidio: [] });
    expect(contar('PedidoCancelado', 'PagoConfirmado')).toEqual({ paso: 'reembolsando', pidio: ['Reembolsar'] });
  });
  it('una respuesta repetida no pide el reembolso otra vez', () =>
    expect(contar('PagoConfirmado', 'CancelacionPedida', 'ComandaAnulada', 'ComandaAnulada').pidio).toEqual(['AnularComanda', 'Reembolsar']));
  it('sin respuesta, insiste; y si nadie contesta, avisa a una persona', () => {
    expect(contar('PagoConfirmado', 'CancelacionPedida', 'TiempoAgotado').pidio).toEqual(['AnularComanda', 'AnularComanda']);
    expect(contar('PagoConfirmado', 'CancelacionPedida', ...Array<Noticia>(5).fill('TiempoAgotado')).paso).toBe('atascada');
  });
});
// #endregion prueba-saga

it('cada espera tiene su límite, y al terminar ya no se espera nada', () => {
  expect(nuevaSaga('p-42', ahora).venceEn).toEqual(new Date('2026-12-14T18:15Z'));
  expect(avanzar(nuevaSaga('p-42', ahora), 'PagoConfirmado', ahora).saga.venceEn).toBeNull();
});
