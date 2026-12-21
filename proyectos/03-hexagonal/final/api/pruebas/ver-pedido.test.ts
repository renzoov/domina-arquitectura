import { expect, it } from 'vitest';
import { PedidoNoEncontrado } from '../src/aplicacion/dominio/errores';
import { unPedidoValido } from './constructores';
import { viajeDe } from './dobles';
import { prepararAplicacion } from './preparar';

it('suma la preparación del restaurante al viaje, y da más margen si el viaje es aproximado', async () => {
  const exacto = prepararAplicacion({ viaje: viajeDe(10) });
  await exacto.gestionar.realizar(unPedidoValido());
  expect((await exacto.consultar.ver('p-1', 'c-1')).llegada).toEqual({ minimo: 35, maximo: 45, aproximada: false });

  const aproximado = prepararAplicacion({ viaje: viajeDe(10, true) });
  await aproximado.gestionar.realizar(unPedidoValido());
  expect((await aproximado.consultar.ver('p-1', 'c-1')).llegada).toEqual({ minimo: 35, maximo: 50, aproximada: true });
});

it('un pedido cancelado ya no llega', async () => {
  const { gestionar, consultar } = prepararAplicacion();
  await gestionar.realizar(unPedidoValido());
  await gestionar.cancelar('p-1', 'c-1');
  expect(await consultar.ver('p-1', 'c-1')).toMatchObject({ estado: 'cancelado', sePuedeCancelar: false, llegada: null });
});

it('el pedido de otro cliente no se ve', async () => {
  const { gestionar, consultar } = prepararAplicacion();
  await gestionar.realizar(unPedidoValido());
  await expect(consultar.ver('p-1', 'otro')).rejects.toThrow(PedidoNoEncontrado);
});
