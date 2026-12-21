import { serve } from '@hono/node-server';
import { crearAplicacion } from './aplicacion';
import { leerConfig } from './configuracion';
import { externosDe } from './externos';

const config = leerConfig();
const { app, despachar, proyectar, hablarConLaPasarela, asignarPendientes } = crearAplicacion(externosDe(config));

// #region vueltas
/** Repite una tarea sin encimarla: espera a que termine antes de volver a empezar. */
const cada = (ms: number, tarea: () => Promise<unknown>) => {
  const vuelta = () => { tarea().catch((e) => console.error('[tarea]', e)).finally(() => setTimeout(vuelta, ms)); };
  vuelta();
};
cada(200, async () => { await despachar(); await proyectar(); });
cada(200, hablarConLaPasarela);
cada(10_000, asignarPendientes);
// #endregion vueltas

serve({ fetch: app.fetch, port: config.PUERTO }, () => console.log(`Pedidos en http://localhost:${config.PUERTO}: seis módulos, y Pagos guarda toda su historia`));
