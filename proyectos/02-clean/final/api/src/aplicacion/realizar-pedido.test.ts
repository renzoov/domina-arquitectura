import { describe, expect, it } from 'vitest';
import { PLATO, peticionValida, polleria } from '../../pruebas/constructores';
import { catalogoEnMemoria, idsFijos, relojFijo } from '../../pruebas/dobles/puertos-simples';
import { RepositorioDePedidosEnMemoria } from '../../pruebas/dobles/repositorio-de-pedidos-en-memoria';
import { NoLlegaAlMinimo, PlatoNoDisponible, RestauranteCerrado } from '../dominio/errores';
import { RestauranteNoEncontrado } from './errores';
import { RealizarPedido } from './realizar-pedido';

function armar(hora = '13:00') {
  const repo = new RepositorioDePedidosEnMemoria();
  const caso = new RealizarPedido(catalogoEnMemoria([polleria({ abre: 12 * 60, cierra: 23 * 60 })]), repo, relojFijo(hora), idsFijos('p-1'));
  return { repo, caso };
}

describe('RealizarPedido', () => {
  it('guarda el pedido pendiente con los precios del menú', async () => {
    const { repo, caso } = armar();
    expect(await caso.ejecutar(peticionValida)).toEqual({ pedidoId: 'p-1', totalCentavos: 2400 });
    expect((await repo.buscarPorId('p-1'))?.estado).toBe('pendiente');
  });

  // #region prueba-cerrado
  it('rechaza el pedido si el restaurante está cerrado', async () => {
    const caso = new RealizarPedido(
      catalogoEnMemoria([polleria({ abre: 12 * 60, cierra: 23 * 60 })]),
      new RepositorioDePedidosEnMemoria(),
      relojFijo('23:30'),
      idsFijos('p-1'),
    );
    await expect(caso.ejecutar(peticionValida)).rejects.toBeInstanceOf(RestauranteCerrado);
  });
  // #endregion prueba-cerrado

  it('no guarda nada si no llega al mínimo', async () => {
    const { repo, caso } = armar();
    await expect(caso.ejecutar({ ...peticionValida, platos: [{ platoId: PLATO, cantidad: 1 }] })).rejects.toBeInstanceOf(NoLlegaAlMinimo);
    expect(await repo.buscarPorId('p-1')).toBeNull();
  });

  it('rechaza un plato que no está en el menú y un restaurante que no existe', async () => {
    const { caso } = armar();
    await expect(caso.ejecutar({ ...peticionValida, platos: [{ platoId: 'otro', cantidad: 2 }] })).rejects.toBeInstanceOf(PlatoNoDisponible);
    await expect(caso.ejecutar({ ...peticionValida, restauranteId: 'r-9' })).rejects.toBeInstanceOf(RestauranteNoEncontrado);
  });
});
