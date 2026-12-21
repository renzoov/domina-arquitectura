import { serve } from '@hono/node-server';
import { crearAplicacion } from './aplicacion';
import { BusRabbit } from './compartido/infraestructura/bus-rabbit';
import { leerConfig } from './configuracion';
import { externosDe } from './externos';

// #region elegir-el-bus
const config = leerConfig(), externos = externosDe(config);
const bus = config.BUS === 'rabbit' ? new BusRabbit(config.RABBIT_URL, externos.log) : undefined;      // sin él, el de memoria
const { app, despachar, proyectar, hablarConLaPasarela, asignarPendientes, revisarTiempos } = crearAplicacion({ ...externos, bus, notificacionesAparte: !!bus });
// #endregion elegir-el-bus

// #region vueltas
/** Repite una tarea sin encimarla: espera a que termine antes de volver a empezar. */
const cada = (ms: number, tarea: () => Promise<unknown>) => {
  let anterior = '';
  const vuelta = async () => {
    const error = await tarea().then(() => '', String);
    if (error && error !== anterior) console.error('[tarea]', error);       // el mismo error, una sola vez: si no, taparía todo lo demás
    anterior = error;
    setTimeout(vuelta, ms);
  };
  void vuelta();
};
cada(200, async () => { await despachar(); await proyectar(); });
cada(200, hablarConLaPasarela);
cada(10_000, asignarPendientes);
cada(5_000, revisarTiempos);
// #endregion vueltas

serve({ fetch: app.fetch, port: config.PUERTO }, () => console.log(`Pedidos en http://localhost:${config.PUERTO}: mensajes por ${config.BUS === 'rabbit' ? 'RabbitMQ' : 'la memoria del proceso'}`));
if (bus) void bus.arrancar();       // si el broker no está, se atiende igual: los mensajes esperan en la bandeja
