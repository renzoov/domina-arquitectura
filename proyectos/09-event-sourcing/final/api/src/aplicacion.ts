import { Hono } from 'hono';
import { bodyLimit } from 'hono/body-limit';
import { Bus } from './compartido/infraestructura/bus';
import type { BaseDeDatos } from './compartido/infraestructura/db';
import type { Log } from './compartido/infraestructura/deps';
import { traducirError } from './compartido/infraestructura/http';
import { despacharOutbox } from './compartido/infraestructura/outbox';
import { atrasos, ejecutarProyeccion, reconstruir, type Proyeccion } from './compartido/infraestructura/proyecciones';
import type { Reloj } from './compartido/infraestructura/reloj';
import { crearCocina } from './modulos/cocina';
import { crearMenu } from './modulos/menu';
import { crearNotificaciones, type Correo } from './modulos/notificaciones';
import { crearPagos, type Pasarela } from './modulos/pagos';
import { crearPedidos, type Distancias } from './modulos/pedidos';
import { crearReparto, type Mapas } from './modulos/reparto';
import { panelEnVivo } from './panel-en-vivo';

export interface Externos { db: BaseDeDatos; reloj: Reloj; log: Log; pasarela: Pasarela; distancias: Distancias; mapas: Mapas; correo: Correo }

// #region composicion
/** Las relaciones del mapa de contextos, en código. Se lee quién llama a quién y quién solo escucha. */
export function crearAplicacion({ pasarela, distancias, mapas, correo, ...externos }: Externos) {
  const bus = new Bus(externos.log), deps = { ...externos, bus };
  const menu = crearMenu(deps);
  const pagos = crearPagos({ ...deps, pasarela });
  const pedidos = crearPedidos({ ...deps, distancias, menu, pagos });      // el único que llama a otros
  const cocina = crearCocina(deps);
  const reparto = crearReparto({ ...deps, mapas });
  const notificaciones = crearNotificaciones({ ...deps, correo });
  for (const modulo of [pagos, pedidos, cocina, reparto, notificaciones]) modulo.suscribir();

  const api = new Hono()
    .use(bodyLimit({ maxSize: 100 * 1024 }))
    .route('/menu', menu.rutas())
    .route('/pedidos', pedidos.rutas())
    .route('/pagos', pagos.rutas())
    .route('/seguimiento', pedidos.seguimiento())
    .route('/cocina', cocina.comandos())
    .route('/cocina', cocina.lectura())
    .route('/reparto', reparto.rutas())
    .route('/panel', panelEnVivo(bus));

  const deCadaUna = <E>(p: Proyeccion<E>) => ({ nombre: p.nombre, fuente: p.fuente, avanzar: () => ejecutarProyeccion(deps.db, p), reconstruir: () => reconstruir(deps.db, p) });
  const proyecciones = [...pedidos.proyecciones.map(deCadaUna), ...cocina.proyecciones.map(deCadaUna), ...pagos.proyecciones.map(deCadaUna)];
  const app = new Hono().get('/salud', async (c) => c.json({ ok: true, atrasos: await atrasos(deps.db, proyecciones) })).route('/api', api);
  app.notFound((c) => c.json({ error: 'ruta_no_encontrada', mensaje: 'Esa ruta no existe' }, 404));
  app.onError((e, c) => { const r = traducirError(e); return c.json(r.cuerpo, r.estado); });

  const bandejas = { pedidos: pedidos.outbox, cocina: cocina.outbox, reparto: reparto.outbox };
  return {
    app,
    /** Se mira hasta dónde llegó Pagos antes de leer las bandejas: así, lo que causó un pago siempre se reparte antes que el pago. */
    async despachar() {
      const hasta = await pagos.ultimaPosicion();
      return await despacharOutbox(deps.db, bus, bandejas) + await pagos.publicar(hasta);
    },
    hablarConLaPasarela: pagos.hablarConLaPasarela,
    /** Cada proyección avanza por su cuenta: si una falla, las otras siguen. */
    async proyectar() {
      const vueltas = await Promise.allSettled(proyecciones.map((p) => p.avanzar()));
      vueltas.forEach((v, i) => { if (v.status === 'rejected') deps.log.error({ proyeccion: proyecciones[i]?.nombre, error: String(v.reason) }, 'falló una proyección'); });
    },
    async reconstruir() { return Object.fromEntries(await Promise.all(proyecciones.map(async (p) => [p.nombre, await p.reconstruir()] as const))); },
    asignarPendientes: reparto.asignarPendientes,
  };
}
// #endregion composicion

/** Las rutas con sus tipos, para las dos apps. */
export type AppTipo = ReturnType<typeof crearAplicacion>['app'];
