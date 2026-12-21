import { BusRabbit } from '@pedidos/plataforma/bus-rabbit';
import { conectar } from '@pedidos/plataforma/db';
import { crearLog } from '@pedidos/plataforma/log';
import { metricasDeHttp } from '@pedidos/plataforma/metricas';
import { relojDelSistema } from '@pedidos/plataforma/reloj';
import { levantar } from '@pedidos/plataforma/servicio';
import { correoEnSombra, correoPorConsola, crearNotificaciones } from './aplicacion';
import { config } from './configuracion';

const { DATABASE_URL, RABBIT_URL, PUERTO, ESPERA_AL_CERRAR_MS, MODO } = config();
const log = crearLog('notificaciones'), db = conectar(DATABASE_URL), bus = new BusRabbit(RABBIT_URL, log), metricas = metricasDeHttp();
const servicio = crearNotificaciones({ db, bus, reloj: relojDelSistema, log, metricas, correo: MODO === 'sombra' ? correoEnSombra(db) : correoPorConsola });
levantar({ nombre: 'notificaciones', puerto: PUERTO, esperaAlCerrarMs: ESPERA_AL_CERRAR_MS, servicio, db, bus, log, metricas });
