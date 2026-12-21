import { serve } from '@hono/node-server';
import { crearAplicacion } from './aplicacion';
import { conectar } from './compartido/infraestructura/db';
import { relojDelSistema } from './compartido/infraestructura/reloj';
import { leerConfig } from './configuracion';
import { correoPorConsola } from './modulos/notificaciones';
import { PasarelaSimulada } from './modulos/pagos';
import { distanciasEnLineaRecta, distanciasPorMapas } from './modulos/pedidos';
import { mapasSimulados } from './modulos/reparto';

const config = leerConfig();
const { app, despachar, proyectar, asignarPendientes } = crearAplicacion({
  db: conectar(config.DATABASE_URL),
  reloj: relojDelSistema,
  distancias: config.MAPAS_URL ? distanciasPorMapas(config.MAPAS_URL, config.MAPAS_CLAVE) : distanciasEnLineaRecta,
  mapas: mapasSimulados,
  pasarela: new PasarelaSimulada(`${config.URL_PUBLICA}/api/pagos/webhook`, config.PASARELA_SECRETO),
  correo: correoPorConsola,
  log: { info: (datos, m) => console.log(m, JSON.stringify(datos)), error: (datos, m) => console.error(m, JSON.stringify(datos)) },
});

// #region vueltas
/** Repite una tarea sin encimarla: espera a que termine antes de volver a empezar. */
const cada = (ms: number, tarea: () => Promise<unknown>) => {
  const vuelta = () => { tarea().catch((e) => console.error('[tarea]', e)).finally(() => setTimeout(vuelta, ms)); };
  vuelta();
};
cada(200, async () => { await despachar(); await proyectar(); });
cada(10_000, asignarPendientes);
// #endregion vueltas

serve({ fetch: app.fetch, port: config.PUERTO }, () => console.log(`Pedidos en http://localhost:${config.PUERTO}: seis módulos, dos modelos de lectura`));
