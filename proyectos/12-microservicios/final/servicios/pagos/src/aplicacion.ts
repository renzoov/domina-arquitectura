import { Hono } from 'hono';
import { TAREA } from '@pedidos/plataforma/candado';
import type { Deps } from '@pedidos/plataforma/deps';
import { metricasDeHttp } from '@pedidos/plataforma/metricas';
import { atrasos, ejecutarProyeccion, reconstruir } from '@pedidos/plataforma/proyecciones';
import { aplicacionBase, type Servicio } from '@pedidos/plataforma/servicio';
import type { DepsPagos } from './deps';
import { devolver } from './funcionalidades/comandos';
import { AlmacenPostgres } from './infraestructura/almacen-postgres';
import { repositorioDePagos } from './infraestructura/repositorio-de-pagos';
import { almacenDePagos, proyeccionesDePagos } from './lectura/proyecciones';
import type { Pasarela } from './puertos/pasarela';
import { rutasDePagos } from './rutas';
import { rutasInternas } from './rutas-internas';
import { hablarConLaPasarela, publicarPagos } from './seguidores';

export { pasarelaProtegida } from './adaptadores/pasarela-protegida';
export { PasarelaSimulada } from './adaptadores/pasarela-simulada';
export { migraciones } from './migraciones';
export type { Pasarela } from './puertos/pasarela';

// #region servicio-pagos
/** Por dentro es el módulo de siempre. Cambió la entrada: donde había una función, ahora hay una ruta. */
export function crearPagos({ metricas = metricasDeHttp(), clave, ...externos }: Deps & { pasarela: Pasarela; clave: string; metricas?: ReturnType<typeof metricasDeHttp> }) {
  const almacen = new AlmacenPostgres(externos.db);
  const deps: DepsPagos = { ...externos, almacen, pagos: repositorioDePagos(almacen) };
  deps.bus.al('Reembolsar', 'pagos', (c) => devolver(deps, c.pedidoId, c.motivo));       // cuándo toca, lo decide la saga de Pedidos

  const base = aplicacionBase(deps.db, metricas);
  const app = base.app
    .route('/interno', rutasInternas(deps, clave))                                        // para otros servicios: la puerta de entrada no llega aquí
    .route('/api', new Hono().route('/pagos', rutasDePagos(deps)))
    .get('/salud', async (c) => c.json({ ok: true, atrasos: await atrasos(deps.db, proyeccionesDePagos) }));

  const despachar = () => publicarPagos(deps, Infinity);
  const conLaPasarela = () => hablarConLaPasarela(deps);
  const proyectar = async () => { for (const p of proyeccionesDePagos) await ejecutarProyeccion(deps.db, p); };
  return {
    app, prepararCierre: base.prepararCierre, despachar, hablarConLaPasarela: conLaPasarela, proyectar,
    ultimaPosicion: () => almacenDePagos.ultimo(deps.db),
    reconstruir: async () => { for (const p of proyeccionesDePagos) await reconstruir(deps.db, p); },
    vueltas: [
      { cadaMs: 200, tarea: TAREA.repartir, hacer: async () => { await despachar(); await proyectar(); } },
      { cadaMs: 200, tarea: TAREA.pasarela, hacer: conLaPasarela },
    ],
  } satisfies Servicio & Record<string, unknown>;
}
// #endregion servicio-pagos
export type AppDePagos = ReturnType<typeof crearPagos>['app'];
