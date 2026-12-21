import { serve } from '@hono/node-server';
import { crearAppHono } from '../adaptadores/conductores/http/app-hono';
import { crearServidorExpress } from '../adaptadores/conductores/http/servidor-express';
import { armarAplicacion } from './armar-aplicacion';
import { leerConfig } from './configuracion';

const config = leerConfig();
const aplicacion = armarAplicacion(config);
const listo = () => console.log(`API de Pedidos (${config.SERVIDOR}) en http://localhost:${config.PUERTO}`);

// #region servidor
// El cambio en vivo: la misma aplicación, detrás de un framework o del otro.
if (config.SERVIDOR === 'express') crearServidorExpress(aplicacion).listen(config.PUERTO, listo);
else serve({ fetch: crearAppHono(aplicacion).fetch, port: config.PUERTO }, listo);
// #endregion servidor
