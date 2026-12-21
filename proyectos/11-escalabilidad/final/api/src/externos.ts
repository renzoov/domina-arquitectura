import { hostname } from 'node:os';
import type { Externos } from './aplicacion';
import { conectar } from './compartido/infraestructura/db';
import type { Log } from './compartido/infraestructura/deps';
import { MemoriaValkey } from './compartido/infraestructura/memoria-valkey';
import { relojDelSistema } from './compartido/infraestructura/reloj';
import type { Config } from './configuracion';
import { correoPorConsola } from './modulos/notificaciones';
import { pasarelaProtegida, PasarelaSimulada } from './modulos/pagos';
import { distanciasConRespaldo, distanciasEnLineaRecta, distanciasPorMapas } from './modulos/pedidos';
import { mapasSimulados } from './modulos/reparto';

// #region log
/** Una línea de JSON por suceso: se puede buscar por cualquier campo, y dice qué copia lo escribió. */
const escribir = (nivel: string) => (datos: object, mensaje: string) => console.log(JSON.stringify({ en: new Date().toISOString(), nivel, copia: hostname(), mensaje, ...datos }));
const log: Log = { info: escribir('info'), error: escribir('error') };
// #endregion log

/** Lo que está fuera del sistema. Lo usan el servidor y los scripts. */
export const externosDe = (config: Config): Externos => ({
  db: conectar(config.DATABASE_URL),
  replica: config.DATABASE_REPLICA_URL ? conectar(config.DATABASE_REPLICA_URL) : undefined,
  reloj: relojDelSistema,
  distancias: config.MAPAS_URL ? distanciasConRespaldo(distanciasPorMapas(config.MAPAS_URL, config.MAPAS_CLAVE), distanciasEnLineaRecta, log) : distanciasEnLineaRecta,
  mapas: mapasSimulados,
  pasarela: pasarelaProtegida(new PasarelaSimulada(`${config.URL_PUBLICA}/api/pagos/webhook`, config.PASARELA_SECRETO), log),
  correo: correoPorConsola,
  memoria: config.VALKEY_URL === 'local' ? undefined : new MemoriaValkey(config.VALKEY_URL, log),
  log,
});
