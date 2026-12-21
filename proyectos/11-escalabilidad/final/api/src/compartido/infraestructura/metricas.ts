import type { MiddlewareHandler } from 'hono';
import { routePath } from 'hono/route';
import { Counter, Histogram, Registry } from 'prom-client';

// #region metricas
/** Las que se miran en la hora del almuerzo. Pocas, y con pocas etiquetas: cada combinación es una serie nueva que alguien guarda. */
export function crearMetricas(registro = new Registry()) {
  const registers = [registro];
  return {
    registro,
    latencia: new Histogram({ name: 'http_latencia_segundos', help: 'Cuánto tarda cada respuesta', labelNames: ['metodo', 'ruta', 'estado'], buckets: [0.01, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5], registers }),
    pedidos: new Counter({ name: 'pedidos_creados_total', help: 'Pedidos realizados', registers }),
    menu: new Counter({ name: 'cache_menu_total', help: 'Lecturas del menú', labelNames: ['resultado'], registers }),
  };
}
export type Metricas = ReturnType<typeof crearMetricas>;

/** La etiqueta es «/api/pedidos/:id», no la dirección concreta: si no, habría una serie por pedido. */
export const medir = ({ latencia }: Metricas): MiddlewareHandler => async (c, siguiente) => {
  const fin = latencia.startTimer();
  await siguiente();
  fin({ metodo: c.req.method, ruta: routePath(c, -1), estado: c.res.status });
};
// #endregion metricas
