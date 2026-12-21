import { serve } from '@hono/node-server';
import { componer } from './componer';
import { leerConfig } from './configuracion';
import { crearAppHono } from './interfaz/app-hono';

// #region main
const config = leerConfig();                          // si falta algo, falla aquí
const servicios = componer(config);
serve({ fetch: crearAppHono(servicios).fetch, port: config.PUERTO }, () => console.log(`API de Pedidos en http://localhost:${config.PUERTO}`));
// #endregion main
