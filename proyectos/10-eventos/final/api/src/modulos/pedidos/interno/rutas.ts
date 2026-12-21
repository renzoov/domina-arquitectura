import { Hono } from 'hono';
import { comoCliente, comoRestaurante, comoSoporte, cuerpo, type Entorno } from '../../../compartido/infraestructura/http';
import type { DepsPedidos } from './deps';
import { aceptarPedido, cancelarPedido, cuerpoAceptar, cuerpoRechazar, pagarPedido, rechazarPedido } from './funcionalidades/cambiar-pedido';
import { cuerpoRealizar, realizarPedido } from './funcionalidades/realizar-pedido';
import { misPedidos, pedidosPorResponder } from './lectura/consultas';
import { procesosAbiertos } from './saga';

export const rutasDePedidos = (deps: DepsPedidos) => new Hono<Entorno>()
  .post('/', comoCliente, cuerpo(cuerpoRealizar), async (c) => c.json(await realizarPedido({ ...c.req.valid('json'), clienteId: c.get('clienteId') }, deps), 201))
  .get('/', comoCliente, async (c) => c.json(await misPedidos({ clienteId: c.get('clienteId') }, deps)))
  .get('/por-responder', comoRestaurante, async (c) => c.json(await pedidosPorResponder({ restauranteId: c.get('restauranteId') }, deps)))
  .get('/procesos', comoSoporte, async (c) => c.json(await procesosAbiertos(deps)))
  .post('/:id/pagar', comoCliente, async (c) => c.json(await pagarPedido({ pedidoId: c.req.param('id'), clienteId: c.get('clienteId') }, deps), 202))
  .delete('/:id', comoCliente, async (c) => { await cancelarPedido({ pedidoId: c.req.param('id'), clienteId: c.get('clienteId') }, deps); return c.body(null, 204); })
  .post('/:id/aceptar', comoRestaurante, cuerpo(cuerpoAceptar), async (c) => {
    await aceptarPedido({ ...c.req.valid('json'), pedidoId: c.req.param('id'), restauranteId: c.get('restauranteId') }, deps);
    return c.body(null, 204);
  })
  .post('/:id/rechazar', comoRestaurante, cuerpo(cuerpoRechazar), async (c) => {
    await rechazarPedido({ ...c.req.valid('json'), pedidoId: c.req.param('id'), restauranteId: c.get('restauranteId') }, deps);
    return c.body(null, 204);
  });
