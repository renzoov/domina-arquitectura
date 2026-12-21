import { describe, expect, it } from 'vitest';
import { acuerdos } from '../src/modulos/liquidaciones/interno/esquema';
import { promociones } from '../src/modulos/precios/interno/esquema';
import { escenario, prepararSistema } from './probar';

const sistema = prepararSistema();
const { db, pedir, despachar } = sistema;

describe('precios', () => {
  it('la promoción del restaurante se descuenta sola, y el cupón va después', async () => {
    const e = await escenario(sistema), cupon = await e.cupon();
    await db.insert(promociones).values({ restauranteId: e.restauranteId, nombre: 'Todo al 20 % menos', regla: { tipo: 'porcentaje', porcentaje: 20 } });
    expect(await (await pedir('GET', `/precios/promociones/${e.restauranteId}`)).json()).toMatchObject([{ nombre: 'Todo al 20 % menos' }]);
    expect(await (await e.realizar({ cupon })).json()).toMatchObject({ totalCentavos: 2_000 - 400 - 500 + 200 });
  });
});

describe('liquidaciones', () => {
  it('suma lo entregado y pagado del mes, con el acuerdo del restaurante', async () => {
    const e = await escenario(sistema);
    await db.insert(acuerdos).values({ restauranteId: e.restauranteId, comision: { tipo: 'escalonada', tramos: [{ desdePedidos: 0, porcentaje: 15 }] } });
    const id = await e.nuevoPedido();
    await e.nuevoPedido();                                  // este nunca se entrega
    await e.aceptar(id);
    await e.pagar(id);
    for (const paso of ['empezar', 'lista']) await pedir('POST', `/cocina/comandas/${id}/${paso}`, e.restaurante);
    await despachar();
    await pedir('POST', `/reparto/entregas/${id}/completar`, e.restaurante);
    await despachar();
    expect(await (await pedir('GET', '/liquidaciones/2026-12', e.restaurante)).json()).toEqual({ pedidos: 1, ventasCentavos: 2_200, comisionCentavos: 330, aPagarCentavos: 1_870 });
    expect(await (await pedir('GET', '/liquidaciones/2026-11', e.restaurante)).json()).toMatchObject({ pedidos: 0, aPagarCentavos: 0 });
    expect(await (await pedir('GET', '/liquidaciones/entregados.csv', e.restaurante)).text()).toContain(`${id};`);
    expect((await pedir('GET', '/liquidaciones/2026-13', e.restaurante)).status).toBe(400);
  });
});
