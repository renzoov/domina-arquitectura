import type { Cobrador } from '../aplicacion/puertos/salida/cobrador';
import type { EstimadorDeEntrega } from '../aplicacion/puertos/salida/estimador-de-entrega';
import type { Notificador } from '../aplicacion/puertos/salida/notificador';
import { NotificadorPorConsola } from '../adaptadores/conducidos/avisos/notificador-por-consola';
import { NotificadorPorCorreo } from '../adaptadores/conducidos/avisos/notificador-por-correo';
import { NotificadorPush } from '../adaptadores/conducidos/avisos/notificador-push';
import { RepartidorDeAvisos } from '../adaptadores/conducidos/avisos/repartidor-de-avisos';
import { EstimadorPorDistancia } from '../adaptadores/conducidos/mapas/estimador-por-distancia';
import { EstimadorPorMapas } from '../adaptadores/conducidos/mapas/estimador-por-mapas';
import { CobradorDeLaPasarela } from '../adaptadores/conducidos/pagos/cobrador-de-la-pasarela';
import { CobradorSimulado } from '../adaptadores/conducidos/pagos/cobrador-simulado';
import { registroEnConsola as registro } from '../compartido/registro';
import type { Config } from './configuracion';

// #region elegir-adaptadores
export function elegirCobrador(config: Config): Cobrador {
  if (config.PAGOS === 'real') return new CobradorDeLaPasarela(exigir(config, 'PAGOS_URL'), exigir(config, 'PAGOS_CLAVE'), registro);
  if (config.ENTORNO === 'produccion') throw new Error('En producción el cobrador debe ser real');
  return new CobradorSimulado();
}

export function elegirNotificador(config: Config): Notificador {
  if (config.ENTORNO !== 'produccion') return new NotificadorPorConsola();
  return new RepartidorDeAvisos([
    new NotificadorPorCorreo(exigir(config, 'SMTP_URL'), exigir(config, 'AVISOS_CORREO')),
    new NotificadorPush(exigir(config, 'PUSH_URL'), exigir(config, 'PUSH_CLAVE')),
  ], registro);
}

/** Falla al arrancar, con el nombre de lo que falta: mejor que descubrirlo con el primer pedido. */
function exigir(config: Config, clave: keyof Config): string {
  const valor = config[clave];
  if (!valor) throw new Error(`Falta la variable ${clave}`);
  return String(valor);
}
// #endregion elegir-adaptadores

/** Un tiempo aproximado no engaña a nadie: aquí el simulado sí puede ir a producción. */
export function elegirEstimador(config: Config): EstimadorDeEntrega {
  if (config.MAPAS === 'real') return new EstimadorPorMapas(exigir(config, 'MAPAS_URL'), exigir(config, 'MAPAS_CLAVE'), registro);
  return new EstimadorPorDistancia();
}
