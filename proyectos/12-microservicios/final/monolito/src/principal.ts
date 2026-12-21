import { levantar } from '@pedidos/plataforma/servicio';
import { crearAplicacion } from './aplicacion';
import { crearMetricas } from './compartido/infraestructura/metricas';
import { config } from './configuracion';
import { externosDe } from './externos';

const conf = config(), externos = externosDe(conf), metricas = crearMetricas();
levantar({ nombre: 'monolito', puerto: conf.PUERTO, esperaAlCerrarMs: conf.ESPERA_AL_CERRAR_MS, servicio: crearAplicacion({ ...externos, metricas }), metricas, ...externos });
