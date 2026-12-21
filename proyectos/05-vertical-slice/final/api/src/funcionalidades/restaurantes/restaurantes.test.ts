import { randomUUID } from 'node:crypto';
import { expect, it } from 'vitest';
import { prepararApp } from '../../../pruebas/probar';

const { pedir, sembrar } = prepararApp();
const comoRestaurante = (id: string) => ({ 'x-restaurante-id': id });

it('cambia su horario, también si cierra después de medianoche', async () => {
  const { restauranteId } = await sembrar.restaurante();
  expect((await pedir('PUT', '/mi-restaurante/horario', comoRestaurante(restauranteId), { abre: 1080, cierra: 120 })).status).toBe(204);
  expect(await (await pedir('GET', `/restaurantes/${restauranteId}`, {})).json()).toMatchObject({ abre: 1080, cierra: 120, platos: [{ nombre: 'Pizza margarita' }] });
  expect((await pedir('PUT', '/mi-restaurante/horario', comoRestaurante(restauranteId), { abre: 600, cierra: 600 })).status).toBe(422);
  expect((await pedir('PUT', '/mi-restaurante/horario', comoRestaurante(randomUUID()), { abre: 600, cierra: 660 })).status).toBe(404);
});

it('el panel agrupa por la hora del restaurante, sin los cancelados', async () => {
  const { restauranteId } = await sembrar.restaurante();
  for (const [hora, estado] of [['17:10', 'entregado'], ['17:50', 'pendiente'], ['18:05', 'pendiente'], ['18:10', 'cancelado']] as const)
    await sembrar.pedido({ restauranteId, estado, creadoEn: new Date(`2027-01-10T${hora}Z`) });
  await sembrar.pedido({ restauranteId, creadoEn: new Date('2027-01-11T05:30Z') });   // ya es el 11 en Lima
  const r = await pedir('GET', '/mi-restaurante/panel?dia=2027-01-10', comoRestaurante(restauranteId));
  expect(await r.json()).toEqual([{ hora: 12, pedidos: 2, ventasCentavos: 5_400 }, { hora: 13, pedidos: 1, ventasCentavos: 2_700 }]);
});
