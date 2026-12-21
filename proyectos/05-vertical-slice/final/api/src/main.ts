import { serve } from '@hono/node-server';
import { crearApp } from './app';
import { leerConfig } from './configuracion';
import { conectar } from './infraestructura/db';
import { distanciasEnLineaRecta, distanciasPorMapas } from './infraestructura/distancias';
import { notificadorPorConsola } from './infraestructura/notificador';
import { relojDelSistema } from './infraestructura/reloj';

const config = leerConfig();
const app = crearApp({
  db: conectar(config.DATABASE_URL),
  distancias: config.MAPAS_URL ? distanciasPorMapas(config.MAPAS_URL, config.MAPAS_CLAVE) : distanciasEnLineaRecta,
  notificador: notificadorPorConsola,
  reloj: relojDelSistema(config.ZONA_HORARIA),
  log: { info: (datos, m) => console.log(m, JSON.stringify(datos)), warn: (datos, m) => console.warn(m, JSON.stringify(datos)) },
});
serve({ fetch: app.fetch, port: config.PUERTO }, () => console.log(`API de Pedidos en http://localhost:${config.PUERTO}`));
