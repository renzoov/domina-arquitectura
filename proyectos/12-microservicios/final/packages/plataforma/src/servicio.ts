import type { Server } from 'node:http';
import { hostname } from 'node:os';
import { setTimeout as esperar } from 'node:timers/promises';
import { serve } from '@hono/node-server';
import { Hono } from 'hono';
import { collectDefaultMetrics } from 'prom-client';
import type { BusRabbit } from './bus-rabbit';
import { soloUna } from './candado';
import type { BaseDeDatos } from './db';
import type { Log } from './deps';
import { traducirError } from './http';
import { medir, type MetricasDeHttp } from './metricas';
import { rutasDeSalud } from './salud';

// #region servicio
/** Una tarea que se repite. Aunque haya varias copias, cada vez la hace una. */
export interface Vuelta { cadaMs: number; tarea: number; hacer: () => Promise<unknown> }
/** Todos los servicios se ven igual desde fuera: así se levantan, se vigilan y se apagan de la misma manera. */
export interface Servicio {
  app: { fetch(peticion: Request): Response | Promise<Response>; request(ruta: string, opciones?: RequestInit): Response | Promise<Response> };
  vueltas: Vuelta[];
  prepararCierre(): void;
}
// #endregion servicio

/** Lo que tiene cualquier aplicación, además de sus rutas: salud, métricas y errores con la misma forma. */
export function aplicacionBase(db: BaseDeDatos, metricas: MetricasDeHttp) {
  const salud = rutasDeSalud(db);
  const app = new Hono()
    .use(medir(metricas))
    .route('/', salud.rutas)
    .get('/metricas', async (c) => c.text(await metricas.registro.metrics(), 200, { 'content-type': metricas.registro.contentType }));
  app.notFound((c) => c.json({ error: 'ruta_no_encontrada', mensaje: 'Esa ruta no existe' }, 404));
  app.onError((e, c) => { const r = traducirError(e); return c.json(r.cuerpo, r.estado); });
  return { app, prepararCierre: salud.prepararCierre };
}

/** Repite las tareas de un servicio sin encimarlas. Devuelve la función que las detiene. */
export function repetir(vueltas: Vuelta[], db: BaseDeDatos, log: Log): () => void {
  let detenido = false;
  for (const { cadaMs, tarea, hacer } of vueltas) {
    let anterior = '';
    const vuelta = async () => {
      const error = await soloUna(db, tarea, hacer).then(() => '', String);
      if (error && error !== anterior) log.error({ tarea, error }, 'falló una tarea');       // el mismo error, una sola vez: si no, taparía todo lo demás
      anterior = error;
      if (!detenido) setTimeout(vuelta, cadaMs);
    };
    void vuelta();
  }
  return () => { detenido = true; };
}

export interface Arranque { nombre: string; puerto: number; esperaAlCerrarMs: number; servicio: Servicio; db: BaseDeDatos; bus: BusRabbit; log: Log; metricas: MetricasDeHttp }

// #region levantar
/** Arranca, y al recibir la señal de apagado termina lo empezado antes de salir. Si el broker no está, se atiende igual. */
export function levantar({ nombre, puerto, esperaAlCerrarMs, servicio, db, bus, log, metricas }: Arranque): void {
  collectDefaultMetrics({ register: metricas.registro });
  const detener = repetir(servicio.vueltas, db, log);
  const conCopia = async (peticion: Request) => { const r = await servicio.app.fetch(peticion); r.headers.set('x-copia', `${nombre}@${hostname()}`); return r; };
  const servidor = serve({ fetch: conCopia, port: puerto }, () => log.info({ puerto }, 'escuchando')) as Server;
  void bus.arrancar();

  let cerrando = false;
  const cerrar = async () => {
    if (cerrando) return;
    cerrando = true;
    servicio.prepararCierre();
    detener();
    await esperar(esperaAlCerrarMs);                                         // sigue atendiendo mientras la puerta de entrada se entera
    await Promise.race([new Promise((listo) => { servidor.close(listo); }), esperar(5_000)]);
    servidor.closeAllConnections();
    await bus.cerrar();
    await db.$client.end();
    process.exit(0);
  };
  process.on('SIGTERM', cerrar);
  process.on('SIGINT', cerrar);
}
// #endregion levantar
