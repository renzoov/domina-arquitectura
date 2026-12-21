import { serve } from '@hono/node-server';
import { crearServicios } from './todos';

const { menu, pedidos, reparto } = crearServicios();
serve({ fetch: menu.fetch, port: 4001 });
serve({ fetch: pedidos.fetch, port: 4002 });
serve({ fetch: reparto.fetch, port: 4003 });
console.log('Menú en :4001, Pedidos en :4002 y Reparto en :4003. Todo en memoria: al reiniciar se empieza de cero.');
