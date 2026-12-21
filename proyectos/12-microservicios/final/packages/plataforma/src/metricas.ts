import type { MiddlewareHandler } from 'hono';
import { routePath } from 'hono/route';
import { Histogram, Registry } from 'prom-client';

// #region metricas
/** Las mismas en todos los servicios, para compararlos en un solo tablero. Pocas, y con pocas etiquetas. */
export function metricasDeHttp(registro = new Registry()) {
  const registers = [registro];
  return {
    registro,
    latencia: new Histogram({ name: 'http_latencia_segundos', help: 'Cuánto tarda cada respuesta', labelNames: ['metodo', 'ruta', 'estado'], buckets: [0.01, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5], registers }),
  };
}
export type MetricasDeHttp = ReturnType<typeof metricasDeHttp>;

/** La etiqueta es «/api/pedidos/:id», no la dirección concreta: si no, habría una serie por pedido. */
export const medir = ({ latencia }: MetricasDeHttp): MiddlewareHandler => async (c, siguiente) => {
  const fin = latencia.startTimer();
  await siguiente();
  fin({ metodo: c.req.method, ruta: routePath(c, -1), estado: c.res.status });
};
// #endregion metricas
