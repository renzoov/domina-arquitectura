import { describe, expect, it } from 'vitest';
import { CuponRechazado, DistanciaNoDisponible, NoLlegaAlMinimo, PlatoNoDisponible, RestauranteCerrado, RestauranteNoEncontrado } from '../src/dominio/errores';
import { unaPeticion } from './constructores';
import { DistanciasFijas, RelojFijo } from './dobles';
import { prepararNucleo } from './preparar';

describe('RealizarPedido', () => {
  it('suma el envío, guarda y avisa', async () => {
    const { realizar, pedidos, notificador, distancias } = prepararNucleo({ distancias: new DistanciasFijas(2) });
    const { pedidoId, totalCentavos } = await realizar.ejecutar(unaPeticion());
    expect(totalCentavos).toBe(2_450 + 300);
    expect((await pedidos.buscarPorId(pedidoId))?.total.centavos).toBe(2_750);
    expect(notificador.nuevos).toEqual([pedidoId]);
    expect(distancias.preguntas[0]?.map((u) => u.latitud)).toEqual([-12.1219, -12.1191]);   // del restaurante al cliente
  });

  // #region prueba-cupon
  it('no deja usar el mismo cupón dos veces', async () => {
    const { realizar } = prepararNucleo();
    await realizar.ejecutar(unaPeticion({ cupon: 'HOLA5' }));
    await expect(realizar.ejecutar(unaPeticion({ cupon: 'HOLA5' }))).rejects.toThrow(new CuponRechazado('ya_usado'));
  });

  it('si el cupón no sirve, no queda nada a medias', async () => {
    const { realizar, pedidos, notificador } = prepararNucleo({ reloj: new RelojFijo('2027-03-01') });
    await expect(realizar.ejecutar(unaPeticion({ cupon: 'HOLA5' }))).rejects.toThrow(new CuponRechazado('vencido'));
    expect(pedidos.cuantos).toBe(0);
    expect(notificador.nuevos).toEqual([]);
  });
  // #endregion prueba-cupon

  it('el descuento baja el total, y un cupón que no existe se rechaza', async () => {
    const { realizar } = prepararNucleo();
    expect((await realizar.ejecutar(unaPeticion({ cupon: 'HOLA5' }))).totalCentavos).toBe(2_450 + 300 - 500);
    await expect(realizar.ejecutar(unaPeticion({ cupon: 'NADA' }))).rejects.toThrow(new CuponRechazado('no_existe'));
  });

  it('no acepta pedidos con el restaurante cerrado, bajo el mínimo o con datos que no existen', async () => {
    await expect(prepararNucleo({ reloj: new RelojFijo('2027-01-10', '23:30') }).realizar.ejecutar(unaPeticion())).rejects.toThrow(RestauranteCerrado);
    const { realizar, pedidos } = prepararNucleo();
    await expect(realizar.ejecutar(unaPeticion({ platos: [{ platoId: 'lomo', cantidad: 1 }] }))).rejects.toThrow(NoLlegaAlMinimo);
    await expect(realizar.ejecutar(unaPeticion({ platos: [{ platoId: 'otro', cantidad: 2 }] }))).rejects.toThrow(PlatoNoDisponible);
    await expect(realizar.ejecutar(unaPeticion({ restauranteId: 'r-9' }))).rejects.toThrow(RestauranteNoEncontrado);
    expect(pedidos.cuantos).toBe(0);
  });

  it('sin distancia no hay precio: no se acepta el pedido', async () => {
    const { realizar } = prepararNucleo({ distancias: new DistanciasFijas('caidas') });
    await expect(realizar.ejecutar(unaPeticion())).rejects.toThrow(DistanciaNoDisponible);
  });
});

it('CotizarPedido da el mismo total que RealizarPedido, sin guardar ni gastar el cupón', async () => {
  const { cotizar, realizar, pedidos } = prepararNucleo();
  const cotizacion = await cotizar.ejecutar(unaPeticion({ cupon: 'HOLA5' }));
  expect(cotizacion).toEqual({ subtotalCentavos: 2_450, envioCentavos: 300, descuentoCentavos: 500, totalCentavos: 2_250 });
  expect(pedidos.cuantos).toBe(0);
  expect((await realizar.ejecutar(unaPeticion({ cupon: 'HOLA5' }))).totalCentavos).toBe(cotizacion.totalCentavos);
});
