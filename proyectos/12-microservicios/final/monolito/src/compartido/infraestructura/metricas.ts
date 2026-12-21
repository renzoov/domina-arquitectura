import { metricasDeHttp } from '@pedidos/plataforma/metricas';
import { Counter, Registry } from 'prom-client';

/** Las de todos los servicios, y dos que solo tienen sentido aquí. */
export function crearMetricas(registro = new Registry()) {
  const registers = [registro];
  return {
    ...metricasDeHttp(registro),
    pedidos: new Counter({ name: 'pedidos_creados_total', help: 'Pedidos realizados', registers }),
    menu: new Counter({ name: 'cache_menu_total', help: 'Lecturas del menú', labelNames: ['resultado'], registers }),
  };
}
export type Metricas = ReturnType<typeof crearMetricas>;
