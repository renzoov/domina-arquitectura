import { Hono } from 'hono';
import { bodyLimit } from 'hono/body-limit';
import { BusDeEventos } from './compartido/infraestructura/bus';
import type { BaseDeDatos } from './compartido/infraestructura/db';
import type { Log } from './compartido/infraestructura/deps';
import { traducirError } from './compartido/infraestructura/http';
import { publicarPendientes } from './compartido/infraestructura/outbox';
import type { Reloj } from './compartido/infraestructura/reloj';
import { suscribirCocina } from './contextos/cocina/reacciones';
import { rutasDeCocina } from './contextos/cocina/rutas';
import { crearMenu } from './contextos/menu/publico';
import { rutasDeMenu } from './contextos/menu/rutas';
import type { Notificador } from './contextos/notificaciones/notificador';
import { suscribirNotificaciones } from './contextos/notificaciones/reacciones';
import type { Cobrador } from './contextos/pagos/cobrador';
import { suscribirPagos } from './contextos/pagos/reacciones';
import type { DepsPedidos } from './contextos/pedidos/deps';
import type { Distancias } from './contextos/pedidos/infraestructura/distancias';
import { RepositorioDePedidosDrizzle } from './contextos/pedidos/infraestructura/repositorio-de-pedidos-drizzle';
import { suscribirPedidos } from './contextos/pedidos/reacciones';
import { rutasDePedidos } from './contextos/pedidos/rutas';

export interface Externos { db: BaseDeDatos; reloj: Reloj; log: Log; distancias: Distancias; cobrador: Cobrador; notificador: Notificador }

// #region componer
/** El único lugar que conoce todos los contextos: los conecta por su interfaz pública y por sus eventos. */
export function crearApp({ db, reloj, log, distancias, cobrador, notificador }: Externos) {
  const deps = { db, reloj, log };
  const pedidos: DepsPedidos = { ...deps, distancias, menu: crearMenu(db), pedidos: new RepositorioDePedidosDrizzle(db) };

  const bus = new BusDeEventos();
  suscribirPedidos(bus, pedidos);
  suscribirPagos(bus, { ...deps, cobrador });
  suscribirCocina(bus, deps);
  suscribirNotificaciones(bus, notificador);

  const api = new Hono()
    .use(bodyLimit({ maxSize: 100 * 1024 }))
    .route('/', rutasDeMenu(deps))
    .route('/', rutasDePedidos(pedidos))
    .route('/', rutasDeCocina(deps));

  const app = new Hono().get('/salud', (c) => c.json({ ok: true })).route('/api', api);
  app.notFound((c) => c.json({ error: 'ruta_no_encontrada', mensaje: 'Esa ruta no existe' }, 404));
  app.onError((e, c) => { const r = traducirError(e); return c.json(r.cuerpo, r.estado); });
  return { app, publicar: () => publicarPendientes(db, bus, log) };
}
// #endregion componer

/** Las rutas con sus tipos: la app web las usa sin escribir ningún DTO a mano. */
export type AppTipo = ReturnType<typeof crearApp>['app'];
