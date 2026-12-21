import { Hono } from 'hono';
import { confirmarCobro, iniciarCobro, reembolsar, type DepsPagos } from './interno/aplicacion';
import { outbox } from './interno/esquema';

export { PasarelaSimulada } from './interno/adaptadores/pasarela-simulada';
export type { Pasarela } from './interno/puertos/pasarela';

// #region api-de-pagos
export const crearPagos = (deps: DepsPagos) => ({
  /** Devuelve el intento, no si se pagó: eso lo dirán PagoConfirmado o PagoRechazado. */
  cobrar: (c: { pedidoId: string; montoCentavos: number }): Promise<{ intentoId: string }> => iniciarCobro(deps, c),

  rutas: () => new Hono().post('/webhook', async (c) => {
    const confirmacion = deps.pasarela.leerConfirmacion(await c.req.text(), c.req.header('x-firma'));
    if (!confirmacion) return c.json({ error: 'firma_invalida', mensaje: 'No reconocemos este mensaje' }, 401);
    await confirmarCobro(deps, confirmacion);
    return c.json({ recibido: true });
  }),

  suscribir() {
    deps.bus.al('PedidoCancelado', 'pagos', (e) => reembolsar(deps, e));
    deps.bus.al('PedidoRechazado', 'pagos', (e) => reembolsar(deps, e));
    deps.bus.al('PagoTardio', 'pagos', (e) => reembolsar(deps, e));
  },
  outbox,
});
export type Pagos = ReturnType<typeof crearPagos>;
// #endregion api-de-pagos
