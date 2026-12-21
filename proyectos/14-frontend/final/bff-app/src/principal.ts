import { serve } from '@hono/node-server';
import { crearBff } from './aplicacion';
import { crearServicios, type Pedir } from './servicios';

const en = (url: string): Pedir => (ruta, opciones) => fetch(url + ruta, opciones);
const { MENU_URL = 'http://localhost:4001', PEDIDOS_URL = 'http://localhost:4002', REPARTO_URL = 'http://localhost:4003' } = process.env;
serve({ fetch: crearBff(crearServicios({ menu: en(MENU_URL), pedidos: en(PEDIDOS_URL), reparto: en(REPARTO_URL) })).fetch, port: 3000 }, () => console.log('El BFF de la app, en http://localhost:3000'));
