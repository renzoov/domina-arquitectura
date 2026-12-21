import { randomUUID } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { crearBffDeSoporte, crearPartes, type Pedir } from './aplicacion';

const PEDIDO = { restaurante: 'La Esquina', platos: ['2× Pizza'], totalCentavos: 2_200, pago: 'pagado', cierre: null, pasos: [{ nombre: 'recibido', en: '2026-12-14T18:00:00.000Z' }] };
const bien: Record<string, () => Response | Promise<Response>> = {
  pedidos: () => Response.json(PEDIDO),
  pagos: () => Response.json({ estado: 'cobrado', pasos: [{ saldoCentavos: 0 }, { saldoCentavos: 2_200 }] }),
  reparto: () => Response.json({ repartidor: 'Rosa', completadaEn: null, otroDatoNuevo: true }),
};
function pantalla(cambios: typeof bien = {}) {
  const servicios = { ...bien, ...cambios }, pedir: Pedir = async (url) => servicios[new URL(url).hostname]!();
  const log = { info() {}, error() {} };
  const app = crearBffDeSoporte({ log, partes: crearPartes({ pedidos: 'http://pedidos', pagos: 'http://pagos', reparto: 'http://reparto' }, log, pedir) });
  return app.request(`/api/soporte/pedidos/${randomUUID()}`, { headers: { 'x-agente': 'Ana' } });
}
const caido = () => { throw new Error('ECONNREFUSED'); };

// #region prueba-componer
describe('la pantalla de soporte', () => {
  it('junta lo que sabe cada servicio', async () => {
    expect(await (await pantalla()).json()).toMatchObject({ pedido: { restaurante: 'La Esquina' }, pago: { datos: { saldoCentavos: 2_200 } }, entrega: { datos: { repartidor: 'Rosa' } } });
  });

  it('si Pagos no contesta, se ve el resto', async () => {
    const r = await pantalla({ pagos: caido });
    expect(r.status).toBe(200);
    expect(await r.json()).toMatchObject({ pedido: { pago: 'pagado' }, pago: { disponible: false }, entrega: { disponible: true } });
  });

  it('que todavía no haya entrega no es una falla', async () => {
    expect(await (await pantalla({ reparto: () => Response.json({}, { status: 404 }) })).json()).toMatchObject({ entrega: { disponible: true, datos: null } });
  });

  it('sin el pedido no hay pantalla', async () => {
    expect((await pantalla({ pedidos: caido })).status).toBe(503);
    expect((await pantalla({ pedidos: () => Response.json({}, { status: 404 }) })).status).toBe(404);
  });
});
// #endregion prueba-componer
