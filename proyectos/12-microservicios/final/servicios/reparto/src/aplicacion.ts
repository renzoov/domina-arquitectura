import { Hono } from 'hono';
import { TAREA } from '@pedidos/plataforma/candado';
import { metricasDeHttp } from '@pedidos/plataforma/metricas';
import { despacharOutbox, esperandoDesde } from '@pedidos/plataforma/outbox';
import { aplicacionBase, type Servicio } from '@pedidos/plataforma/servicio';
import { asignarPendientes, crearEntrega, type DepsReparto } from './entregas';
import { outbox } from './esquema';
import { rutasDeReparto } from './rutas';

export { mapasSimulados, type Mapas } from './mapas';
export { migraciones } from './migraciones';

// #region servicio-reparto
/** Nadie lo llama para trabajar: se entera de que una comanda está lista, y cuenta lo que hizo. */
export function crearReparto({ metricas = metricasDeHttp(), ...deps }: DepsReparto & { metricas?: ReturnType<typeof metricasDeHttp> }) {
  deps.bus.al('ComandaLista', 'reparto', (e) => crearEntrega(deps, e));
  const base = aplicacionBase(deps.db, metricas), bandejas = { reparto: outbox };
  const app = base.app
    .route('/api', new Hono().route('/reparto', rutasDeReparto(deps)))
    .get('/salud', async (c) => c.json({ ok: true, esperandoDesde: await esperandoDesde(deps.db, bandejas) }));
  const despachar = () => despacharOutbox(deps.db, deps.bus, bandejas), asignar = () => asignarPendientes(deps);
  return {
    app, prepararCierre: base.prepararCierre, despachar, asignarPendientes: asignar,
    vueltas: [{ cadaMs: 200, tarea: TAREA.repartir, hacer: despachar }, { cadaMs: 10_000, tarea: TAREA.asignar, hacer: asignar }],
  } satisfies Servicio & Record<string, unknown>;
}
// #endregion servicio-reparto
export type AppDeReparto = ReturnType<typeof crearReparto>['app'];
