import { BusRabbit } from '@pedidos/plataforma/bus-rabbit';
import { conectar } from '@pedidos/plataforma/db';
import { crearLog } from '@pedidos/plataforma/log';
import { relojDelSistema } from '@pedidos/plataforma/reloj';
import { MemoriaValkey } from './compartido/infraestructura/memoria-valkey';
import type { Config } from './configuracion';
import { cobradorHttp, distanciasConRespaldo, distanciasEnLineaRecta, distanciasPorMapas } from './modulos/pedidos';

/** Lo que está fuera de este proceso. Lo usan el servidor y los scripts. */
export function externosDe(config: Config) {
  const log = crearLog('monolito');
  return {
    db: conectar(config.DATABASE_URL),
    replica: config.DATABASE_REPLICA_URL ? conectar(config.DATABASE_REPLICA_URL) : undefined,
    bus: new BusRabbit(config.RABBIT_URL, log),
    memoria: config.VALKEY_URL === 'local' ? undefined : new MemoriaValkey(config.VALKEY_URL, log),
    distancias: config.MAPAS_URL ? distanciasConRespaldo(distanciasPorMapas(config.MAPAS_URL, config.MAPAS_CLAVE), distanciasEnLineaRecta, log) : distanciasEnLineaRecta,
    cobrador: cobradorHttp({ url: config.PAGOS_URL, clave: config.PAGOS_CLAVE, log }),
    reloj: relojDelSistema,
    log,
  };
}
