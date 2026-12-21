import { Hono } from 'hono';
import { comoCliente, cuerpo, type Entorno } from '../../../infraestructura/http';
import { aplicarCupon, cuerpoCupon } from './handler';

export const rutaAplicarCupon = new Hono<Entorno>().post('/pedidos/:id/cupon', comoCliente, cuerpo(cuerpoCupon), async (c) =>
  c.json(await aplicarCupon({ ...c.req.valid('json'), pedidoId: c.req.param('id'), clienteId: c.get('clienteId') }, c.get('deps'))));
