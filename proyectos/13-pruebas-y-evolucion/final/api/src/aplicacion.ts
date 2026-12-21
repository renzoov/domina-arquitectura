import { Hono } from 'hono';
import { bodyLimit } from 'hono/body-limit';
import { Bus } from './compartido/infraestructura/bus';
import type { BaseDeDatos } from './compartido/infraestructura/db';
import type { Log } from './compartido/infraestructura/deps';
import { traducirError } from './compartido/infraestructura/http';
import { despacharOutbox } from './compartido/infraestructura/outbox';
import type { Reloj } from './compartido/infraestructura/reloj';
import { crearCocina } from './modulos/cocina';
import { crearLiquidaciones } from './modulos/liquidaciones';
import { crearMenu } from './modulos/menu';
import { crearNotificaciones, type Correo } from './modulos/notificaciones';
import { crearPagos, type Pasarela } from './modulos/pagos';
import { crearPedidos, type Distancias } from './modulos/pedidos';
import { crearPrecios } from './modulos/precios';
import { crearReparto, type Mapas } from './modulos/reparto';
import { panelEnVivo } from './panel-en-vivo';

export interface Externos { db: BaseDeDatos; reloj: Reloj; log: Log; pasarela: Pasarela; distancias: Distancias; mapas: Mapas; correo: Correo }

// #region composicion
/** Las relaciones del mapa de contextos, en código. Se lee quién llama a quién y quién solo escucha. */
export function crearAplicacion({ pasarela, distancias, mapas, correo, ...externos }: Externos) {
  const bus = new Bus(externos.log), deps = { ...externos, bus };
  const menu = crearMenu(deps);
  const precios = crearPrecios(deps);
  const pagos = crearPagos({ ...deps, pasarela });
  const pedidos = crearPedidos({ ...deps, distancias, menu, precios, pagos });      // el único que llama a otros
  const cocina = crearCocina(deps);
  const reparto = crearReparto({ ...deps, mapas });
  const notificaciones = crearNotificaciones({ ...deps, correo });
  const liquidaciones = crearLiquidaciones(deps);
  for (const modulo of [pagos, pedidos, cocina, reparto, notificaciones, liquidaciones]) modulo.suscribir();

  const api = new Hono()
    .use(bodyLimit({ maxSize: 100 * 1024 }))
    .route('/menu', menu.rutas())
    .route('/precios', precios.rutas())
    .route('/pedidos', pedidos.rutas())
    .route('/pagos', pagos.rutas())
    .route('/cocina', cocina.rutas())
    .route('/reparto', reparto.rutas())
    .route('/liquidaciones', liquidaciones.rutas())
    .route('/panel', panelEnVivo(bus));

  const app = new Hono().get('/salud', (c) => c.json({ ok: true, precios: precios.usos() })).route('/api', api);
  app.notFound((c) => c.json({ error: 'ruta_no_encontrada', mensaje: 'Esa ruta no existe' }, 404));
  app.onError((e, c) => { const r = traducirError(e); return c.json(r.cuerpo, r.estado); });

  const bandejas = [pedidos.outbox, pagos.outbox, cocina.outbox, reparto.outbox];
  return { app, despachar: () => despacharOutbox(deps.db, bus, bandejas), asignarPendientes: reparto.asignarPendientes };
}
// #endregion composicion

/** Las rutas con sus tipos, para las dos apps. */
export type AppTipo = ReturnType<typeof crearAplicacion>['app'];
