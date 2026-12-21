import type { Externos } from './aplicacion';
import { conectar } from './compartido/infraestructura/db';
import { relojDelSistema } from './compartido/infraestructura/reloj';
import type { Config } from './configuracion';
import { correoPorConsola } from './modulos/notificaciones';
import { PasarelaSimulada } from './modulos/pagos';
import { distanciasEnLineaRecta, distanciasPorMapas } from './modulos/pedidos';
import { mapasSimulados } from './modulos/reparto';

/** Lo que está fuera del sistema. Lo usan el servidor y los scripts. */
export const externosDe = (config: Config): Externos => ({
  db: conectar(config.DATABASE_URL),
  reloj: relojDelSistema,
  distancias: config.MAPAS_URL ? distanciasPorMapas(config.MAPAS_URL, config.MAPAS_CLAVE) : distanciasEnLineaRecta,
  mapas: mapasSimulados,
  pasarela: new PasarelaSimulada(`${config.URL_PUBLICA}/api/pagos/webhook`, config.PASARELA_SECRETO),
  correo: correoPorConsola,
  log: { info: (datos, m) => console.log(m, JSON.stringify(datos)), error: (datos, m) => console.error(m, JSON.stringify(datos)) },
});
