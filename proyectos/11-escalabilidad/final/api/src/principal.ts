import type { Server } from 'node:http';
import { hostname } from 'node:os';
import { setTimeout as esperar } from 'node:timers/promises';
import { serve } from '@hono/node-server';
import { collectDefaultMetrics } from 'prom-client';
import { crearAplicacion } from './aplicacion';
import { BusRabbit } from './compartido/infraestructura/bus-rabbit';
import { soloUna, TAREA } from './compartido/infraestructura/candado';
import { crearMetricas } from './compartido/infraestructura/metricas';
import { leerConfig } from './configuracion';
import { externosDe } from './externos';

// #region elegir-el-bus
const config = leerConfig(), externos = externosDe(config);
const bus = config.BUS === 'rabbit' ? new BusRabbit(config.RABBIT_URL, externos.log) : undefined;      // sin él, el de memoria
const metricas = crearMetricas();
collectDefaultMetrics({ register: metricas.registro });            // memoria, CPU y pausas del proceso
const { app, despachar, proyectar, hablarConLaPasarela, asignarPendientes, revisarTiempos, prepararCierre } = crearAplicacion({ ...externos, metricas, bus, notificacionesAparte: !!bus });
// #endregion elegir-el-bus

// #region vueltas
/** Repite una tarea sin encimarla. Todas las copias lo intentan, y cada vez la hace una sola. */
let cerrando = false;
const cada = (ms: number, tarea: number, hacer: () => Promise<unknown>) => {
  let anterior = '';
  const vuelta = async () => {
    const error = await soloUna(externos.db, tarea, hacer).then(() => '', String);
    if (error && error !== anterior) externos.log.error({ tarea, error }, 'falló una tarea');       // el mismo error, una sola vez: si no, taparía todo lo demás
    anterior = error;
    if (!cerrando) setTimeout(vuelta, ms);
  };
  void vuelta();
};
cada(200, TAREA.repartir, async () => { await despachar(); await proyectar(); });
cada(200, TAREA.pasarela, hablarConLaPasarela);
cada(10_000, TAREA.asignar, asignarPendientes);
cada(5_000, TAREA.tiempos, revisarTiempos);
// #endregion vueltas

const conCopia: typeof app.fetch = async (...a) => { const r = await app.fetch(...a); r.headers.set('x-copia', hostname()); return r; };       // para ver quién contestó
const servidor = serve({ fetch: conCopia, port: config.PUERTO }, () => console.log(`Pedidos en http://localhost:${config.PUERTO}: mensajes por ${config.BUS === 'rabbit' ? 'RabbitMQ' : 'la memoria del proceso'}`)) as Server;
if (bus) void bus.arrancar();       // si el broker no está, se atiende igual: los mensajes esperan en la bandeja

// #region cierre
/** Avisa que se va, sigue atendiendo mientras el balanceador se entera, termina lo empezado y recién entonces sale. */
async function cerrar() {
  if (cerrando) return;
  cerrando = true;
  prepararCierre();
  await esperar(config.ESPERA_AL_CERRAR_MS);
  const terminado = new Promise((listo) => { servidor.close(listo); });      // no acepta más, y espera a las que están en curso
  await Promise.race([terminado, esperar(5_000)]);
  servidor.closeAllConnections();                                            // las que miran en vivo no terminan nunca: se conectarán a otra copia
  await bus?.cerrar();
  await externos.db.$client.end();
  process.exit(0);
}
process.on('SIGTERM', cerrar);
process.on('SIGINT', cerrar);
// #endregion cierre
