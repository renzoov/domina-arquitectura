import { serve } from '@hono/node-server';
import { crearApp } from './app';
import { conectar } from './compartido/infraestructura/db';
import { relojDelSistema } from './compartido/infraestructura/reloj';
import { leerConfig } from './configuracion';
import { notificadorPorConsola } from './contextos/notificaciones/notificador';
import { CobradorPorPasarela } from './contextos/pagos/anticorrupcion/pasarela';
import { pasarelaSimulada } from './contextos/pagos/anticorrupcion/proveedor';
import { distanciasEnLineaRecta, distanciasPorMapas } from './contextos/pedidos/infraestructura/distancias';

const config = leerConfig();
const { app, publicar } = crearApp({
  db: conectar(config.DATABASE_URL),
  reloj: relojDelSistema,
  distancias: config.MAPAS_URL ? distanciasPorMapas(config.MAPAS_URL, config.MAPAS_CLAVE) : distanciasEnLineaRecta,
  cobrador: new CobradorPorPasarela(pasarelaSimulada),
  notificador: notificadorPorConsola,
  log: { info: (datos, m) => console.log(m, JSON.stringify(datos)), warn: (datos, m) => console.warn(m, JSON.stringify(datos)) },
});

// El publicador: dos veces por segundo mira si quedó algo por repartir. Espera a terminar antes de volver a mirar.
const repartir = () => publicar().catch((e) => console.error('[publicador]', e)).finally(() => setTimeout(repartir, 500));
void repartir();

serve({ fetch: app.fetch, port: config.PUERTO }, () => console.log(`API de Pedidos en http://localhost:${config.PUERTO}`));
