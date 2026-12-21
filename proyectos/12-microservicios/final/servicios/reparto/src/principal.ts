import { BusRabbit } from '@pedidos/plataforma/bus-rabbit';
import { conectar } from '@pedidos/plataforma/db';
import { crearLog } from '@pedidos/plataforma/log';
import { metricasDeHttp } from '@pedidos/plataforma/metricas';
import { relojDelSistema } from '@pedidos/plataforma/reloj';
import { levantar } from '@pedidos/plataforma/servicio';
import { crearReparto, mapasSimulados } from './aplicacion';
import { config } from './configuracion';

const { DATABASE_URL, RABBIT_URL, PUERTO, ESPERA_AL_CERRAR_MS } = config();
const log = crearLog('reparto'), db = conectar(DATABASE_URL), bus = new BusRabbit(RABBIT_URL, log), metricas = metricasDeHttp();
const servicio = crearReparto({ db, bus, reloj: relojDelSistema, log, metricas, mapas: mapasSimulados });
levantar({ nombre: 'reparto', puerto: PUERTO, esperaAlCerrarMs: ESPERA_AL_CERRAR_MS, servicio, db, bus, log, metricas });
