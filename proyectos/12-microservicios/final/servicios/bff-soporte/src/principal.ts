import { serve } from '@hono/node-server';
import { crearLog } from '@pedidos/plataforma/log';
import { crearBffDeSoporte, crearPartes } from './aplicacion';
import { config } from './configuracion';

const { PUERTO, PEDIDOS_URL, PAGOS_URL, REPARTO_URL } = config(), log = crearLog('bff-soporte');
const servidor = serve({ fetch: crearBffDeSoporte({ log, partes: crearPartes({ pedidos: PEDIDOS_URL, pagos: PAGOS_URL, reparto: REPARTO_URL }, log) }).fetch, port: PUERTO }, () => log.info({ puerto: PUERTO }, 'escuchando'));
for (const senal of ['SIGTERM', 'SIGINT'] as const) process.on(senal, () => servidor.close(() => process.exit(0)));       // no guarda nada: solo termina lo que está contestando
