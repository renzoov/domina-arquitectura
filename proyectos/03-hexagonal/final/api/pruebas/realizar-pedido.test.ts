import { describe, expect, it } from 'vitest';
import { Dinero } from '../src/aplicacion/dominio/dinero';
import { NoLlegaAlMinimo, PagoRechazado, PasarelaNoDisponible, PlatoNoDisponible, RestauranteCerrado, RestauranteNoEncontrado } from '../src/aplicacion/dominio/errores';
import { unPedidoValido } from './constructores';
import { prepararAplicacion } from './preparar';

// #region prueba-realizar
describe('Realizar un pedido', () => {
  it('cobra el total y avisa al restaurante', async () => {
    const { gestionar, cobrador, notificador } = prepararAplicacion();

    const { pedidoId, totalCentavos } = await gestionar.realizar(unPedidoValido({ platos: [{ platoId: 'lomo', cantidad: 2 }] }));

    expect(totalCentavos).toBe(2_450);
    expect(cobrador.cobros).toEqual([{ pedidoId, monto: Dinero.centavos(2_450) }]);
    expect(notificador.nuevos).toEqual([pedidoId]);
  });

  it('no cobra si el restaurante está cerrado', async () => {
    const { gestionar, cobrador } = prepararAplicacion({ hora: '23:30' });
    await expect(gestionar.realizar(unPedidoValido())).rejects.toThrow(RestauranteCerrado);
    expect(cobrador.cobros).toEqual([]);
  });
});
// #endregion prueba-realizar

describe('Realizar un pedido: lo que puede salir mal', () => {
  it('no cobra si no llega al mínimo, si el plato no está en el menú o si no existe el restaurante', async () => {
    const { gestionar, cobrador } = prepararAplicacion();
    await expect(gestionar.realizar(unPedidoValido({ platos: [{ platoId: 'lomo', cantidad: 1 }] }))).rejects.toThrow(NoLlegaAlMinimo);
    await expect(gestionar.realizar(unPedidoValido({ platos: [{ platoId: 'otro', cantidad: 2 }] }))).rejects.toThrow(PlatoNoDisponible);
    await expect(gestionar.realizar(unPedidoValido({ restauranteId: 'r-9' }))).rejects.toThrow(RestauranteNoEncontrado);
    expect(cobrador.cobros).toEqual([]);
  });

  // #region prueba-pago
  it('si el pago se rechaza, no hay pedido ni aviso', async () => {
    const { gestionar, cobrador, pedidos, notificador } = prepararAplicacion();
    cobrador.responder({ aprobado: false, motivo: 'fondos_insuficientes' });

    await expect(gestionar.realizar(unPedidoValido())).rejects.toThrow(PagoRechazado);

    expect(await pedidos.buscarPorId('p-1')).toBeNull();
    expect(notificador.nuevos).toEqual([]);
  });

  it('si la pasarela no contesta, no lo confunde con un rechazo', async () => {
    const { gestionar, cobrador } = prepararAplicacion();
    cobrador.caer();
    await expect(gestionar.realizar(unPedidoValido())).rejects.toThrow(PasarelaNoDisponible);
  });
  // #endregion prueba-pago
});
