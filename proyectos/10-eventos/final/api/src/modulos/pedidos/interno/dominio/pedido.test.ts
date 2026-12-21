import { Dinero } from '@pedidos/compartido';
import { describe, expect, it } from 'vitest';
import { ClienteId, PedidoId, PlatoId, RestauranteId } from '../../../../compartido/dominio/ids';
import { Cantidad } from './cantidad';
import { Cupon } from './cupon';
import { Direccion } from './direccion';
import { NoLlegaAlMinimo, NoSePuedeCancelar, NoSePuedePagar, PlatoDeOtroRestaurante, PlatoNoDisponible, RestauranteCerrado } from './errores';
import type { EstadoDelPedido } from './estado';
import { Linea } from './linea';
import { Pedido, type DatosDePedido } from './pedido';
import { ValidadorDeCupones } from './validador-de-cupones';

const ahora = new Date('2026-12-14T18:00Z');
const direccion = Direccion.en('Av. Larco 123', -12.12, -77.03);
const restaurante = { id: RestauranteId.nuevo(), nombre: 'La Esquina', ubicacion: { latitud: -12.11, longitud: -77.03 } };
const pizza = { platoId: PlatoId.nuevo(), restauranteId: restaurante.id, nombre: 'Pizza', precio: Dinero.dolares(10), disponible: true };
const realizar = ({ plato = {}, cantidad = 2, abierto = true, km = 3 } = {}) => Pedido.realizar({
  clienteId: ClienteId.nuevo(), direccion, notas: null, km, ahora, platos: [{ plato: { ...pizza, ...plato }, cantidad: Cantidad.de(cantidad) }],
  restaurante: { ...restaurante, abierto, minimo: Dinero.dolares(12), tarifaPorKm: Dinero.dolares(1.2) },
});
const guardado = (estado: EstadoDelPedido, cambios: Partial<DatosDePedido> = {}) => Pedido.reconstruir({
  id: PedidoId.nuevo(), clienteId: ClienteId.nuevo(), restaurante, direccion, notas: null, estado, version: 1, cupon: null, envio: Dinero.dolares(2), descuento: Dinero.cero(), pagado: Dinero.cero(),
  lineas: [new Linea(pizza.platoId, 'Pizza', Dinero.dolares(10), Cantidad.de(2))], ...cambios,
});

describe('realizar un pedido', () => {
  it('cobra el envío por distancia, y es gratis desde US$ 30.00', () => {
    expect(realizar({ km: 3 }).total).toEqual(Dinero.dolares(23.6));
    expect(realizar({ cantidad: 3 }).envio).toEqual(Dinero.cero());
  });
  it('no se realiza si está cerrado, bajo el mínimo, o con un plato ajeno o agotado', () => {
    expect(() => realizar({ abierto: false })).toThrow(RestauranteCerrado);
    expect(() => realizar({ cantidad: 1 })).toThrow(NoLlegaAlMinimo);
    expect(() => realizar({ plato: { restauranteId: RestauranteId.nuevo() } })).toThrow(PlatoDeOtroRestaurante);
    expect(() => realizar({ plato: { disponible: false } })).toThrow(PlatoNoDisponible);
  });
});

// #region prueba-cancelar
describe('cancelar', () => {
  it('sin pagar, en el momento', () => {
    const p = guardado('aceptado');
    p.cancelar('me arrepentí', ahora);
    expect([p.estado, p.extraerEventos()]).toEqual(['cancelado', [expect.objectContaining({ tipo: 'PedidoCancelado', reembolsar: Dinero.cero() })]]);
  });
  it('pagado, primero se pide; se confirma cuando la comanda quedó anulada', () => {
    const p = guardado('aceptado', { pagado: Dinero.dolares(22) });
    p.cancelar('me arrepentí', ahora);
    expect([p.estado, p.extraerEventos()]).toEqual(['cancelando', [expect.objectContaining({ tipo: 'CancelacionPedida' })]]);
    p.confirmarCancelacion(ahora);
    p.confirmarCancelacion(ahora);
    expect([p.estado, p.extraerEventos()]).toEqual(['cancelado', [expect.objectContaining({ tipo: 'PedidoCancelado', reembolsar: Dinero.dolares(22) })]]);
  });
  it('si la cocina ya empezó, el pedido sigue', () => {
    const p = guardado('cancelando', { pagado: Dinero.dolares(22) });
    p.entrarACocina();                                       // este aviso llega en medio, y no cambia nada
    p.seguirAdelante(ahora);
    expect([p.estado, p.extraerEventos()]).toEqual(['en_cocina', [expect.objectContaining({ tipo: 'CancelacionRechazada' })]]);
  });
  it.each(['en_cocina', 'entregado', 'rechazado', 'cancelado'] as const)('%s: ya no se puede', (estado) => {
    expect(() => guardado(estado).cancelar('tarde', ahora)).toThrow(NoSePuedeCancelar);
  });
});
// #endregion prueba-cancelar

describe('pagar', () => {
  it('no se paga dos veces, ni un pedido que ya terminó', () => {
    expect(() => guardado('aceptado', { pagado: Dinero.dolares(22) }).asegurarQueSePuedePagar()).toThrow(NoSePuedePagar);
    expect(() => guardado('cancelado').asegurarQueSePuedePagar()).toThrow(NoSePuedePagar);
    expect(() => guardado('pendiente').asegurarQueSePuedePagar()).not.toThrow();
  });
  it('el aviso puede llegar dos veces', () => {
    const p = guardado('aceptado');
    p.registrarPago(Dinero.dolares(22));
    p.registrarPago(Dinero.dolares(30));
    expect(p.pagado).toEqual(Dinero.dolares(22));
  });
});

it('un cupón dice por qué no sirve', () => {
  const cupon = new Cupon('ENERO', { porcentaje: 10 }, Dinero.dolares(15), new Date('2027-02-01T05:00Z'), [restaurante.id]);
  const base = { subtotal: Dinero.dolares(20), restauranteId: restaurante.id, usosDelCliente: 0, ahora };
  const validar = (cambio = {}) => new ValidadorDeCupones().validar(cupon, { ...base, ...cambio });
  expect(validar()).toEqual({ aplica: true, descuento: Dinero.dolares(2) });
  expect([validar({ usosDelCliente: 1 }), validar({ ahora: new Date('2027-02-01T05:00Z') }), validar({ subtotal: Dinero.dolares(14) }), validar({ restauranteId: RestauranteId.nuevo() })]
    .map((r) => !r.aplica && r.motivo)).toEqual(['ya_usado', 'vencido', 'no_llega_al_minimo', 'restaurante_no_incluido']);
});
