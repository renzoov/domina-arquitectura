import { randomUUID } from 'node:crypto';
import { expect, it, vi } from 'vitest';
import type { DepsPedidos } from '../deps';
import type { Pedido } from '../dominio/pedido';
import { realizarPedido } from './realizar-pedido';

// #region prueba-con-dobles
const restauranteId = randomUUID(), platoId = randomUUID();

/** Menú es un doble con las dos funciones de su API. Pedidos se prueba sin base y sin saber cómo es Menú por dentro. */
function deps(precioCentavos = 1_000, descuentoCentavos = 0) {
  const guardados: Pedido[] = [];
  return { guardados, deps: {
    menu: {
      platos: async () => [{ platoId, restauranteId, nombre: 'Pizza', precioCentavos, disponible: true }],
      restaurante: async () => ({ id: restauranteId, nombre: 'La Esquina', minimoCentavos: 1_500, tarifaPorKmCentavos: 100, ubicacion: { latitud: 0, longitud: 0 }, abiertoA: () => true }),
    },
    precios: { calcular: async () => ({ subtotalCentavos: 0, descuentoCentavos }) },
    distancias: { entre: async () => 1 },
    pedidos: { obtener: vi.fn(), guardar: async (p: Pedido) => { guardados.push(p); } },
    reloj: { ahora: () => new Date('2026-12-14T18:00Z') }, log: { info: vi.fn(), error: vi.fn() },
  } as unknown as DepsPedidos };
}
const peticion = { clienteId: randomUUID(), restauranteId, platos: [{ platoId, cantidad: 2 }], direccion: { calle: 'Av. Larco 123', latitud: 0, longitud: 0 } };

it('copia el nombre y el precio que respondió Menú', async () => {
  const { deps: d, guardados } = deps();
  expect(await realizarPedido(peticion, d)).toMatchObject({ totalCentavos: 2_200 });
  expect(guardados[0]?.resumenDeLineas).toMatchObject([{ nombre: 'Pizza', precio: { centavos: 1_000 }, cantidad: 2 }]);
});

it('las promociones del restaurante se descuentan solas', async () => {
  expect(await realizarPedido(peticion, deps(1_000, 300).deps)).toMatchObject({ totalCentavos: 1_900 });
});

it('si el precio cambió mientras el cliente miraba, avisa y no guarda nada', async () => {
  const { deps: d, guardados } = deps(1_100);
  await expect(realizarPedido({ ...peticion, subtotalVistoCentavos: 2_000 }, d)).rejects.toThrow('ahora tu pedido suma US$ 22.00');
  expect(guardados).toEqual([]);
});
// #endregion prueba-con-dobles
