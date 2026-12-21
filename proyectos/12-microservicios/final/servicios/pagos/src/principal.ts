import { BusRabbit } from '@pedidos/plataforma/bus-rabbit';
import { conectar } from '@pedidos/plataforma/db';
import { crearLog } from '@pedidos/plataforma/log';
import { metricasDeHttp } from '@pedidos/plataforma/metricas';
import { relojDelSistema } from '@pedidos/plataforma/reloj';
import { levantar } from '@pedidos/plataforma/servicio';
import { crearPagos, pasarelaProtegida, PasarelaSimulada } from './aplicacion';
import { config } from './configuracion';

const { DATABASE_URL, RABBIT_URL, PUERTO, ESPERA_AL_CERRAR_MS, PAGOS_CLAVE, URL_PUBLICA, PASARELA_SECRETO } = config();
const log = crearLog('pagos'), db = conectar(DATABASE_URL), bus = new BusRabbit(RABBIT_URL, log), metricas = metricasDeHttp();
const pasarela = pasarelaProtegida(new PasarelaSimulada(`${URL_PUBLICA}/api/pagos/webhook`, PASARELA_SECRETO), log);
const servicio = crearPagos({ db, bus, reloj: relojDelSistema, log, metricas, pasarela, clave: PAGOS_CLAVE });
levantar({ nombre: 'pagos', puerto: PUERTO, esperaAlCerrarMs: ESPERA_AL_CERRAR_MS, servicio, db, bus, log, metricas });
