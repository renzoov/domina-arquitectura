import { Hono } from 'hono';
import { comoCliente, comoRestaurante, cuerpo, type Entorno } from '../../compartido/infraestructura/http';
import type { DepsPedidos } from './deps';
import { aplicarCupon, cuerpoCupon } from './funcionalidades/aplicar-cupon';
import { cancelarPedido } from './funcionalidades/cancelar-pedido';
import { listarPedidos, pedidosPorResponder, verPedido } from './funcionalidades/consultas';
import { cuerpoRealizar, realizarPedido } from './funcionalidades/realizar-pedido';
import { aceptarPedido, cuerpoRechazar, rechazarPedido } from './funcionalidades/responder-pedido';

export const rutasDePedidos = (deps: DepsPedidos) => new Hono<Entorno>()
  .post('/pedidos', comoCliente, cuerpo(cuerpoRealizar), async (c) =>
    c.json(await realizarPedido({ ...c.req.valid('json'), clienteId: c.get('clienteId') }, deps), 201))
  .get('/pedidos', comoCliente, async (c) => c.json(await listarPedidos({ clienteId: c.get('clienteId') }, deps)))
  .get('/pedidos/:id', comoCliente, async (c) => c.json(await verPedido({ pedidoId: c.req.param('id'), clienteId: c.get('clienteId') }, deps)))
  .delete('/pedidos/:id', comoCliente, async (c) => {
    await cancelarPedido({ pedidoId: c.req.param('id'), clienteId: c.get('clienteId') }, deps);
    return c.body(null, 204);
  })
  .post('/pedidos/:id/cupon', comoCliente, cuerpo(cuerpoCupon), async (c) =>
    c.json(await aplicarCupon({ ...c.req.valid('json'), pedidoId: c.req.param('id'), clienteId: c.get('clienteId') }, deps)))
  .get('/mi-restaurante/pedidos', comoRestaurante, async (c) => c.json(await pedidosPorResponder({ restauranteId: c.get('restauranteId') }, deps)))
  .post('/mi-restaurante/pedidos/:id/aceptar', comoRestaurante, async (c) => {
    await aceptarPedido({ pedidoId: c.req.param('id'), restauranteId: c.get('restauranteId') }, deps);
    return c.body(null, 204);
  })
  .post('/mi-restaurante/pedidos/:id/rechazar', comoRestaurante, cuerpo(cuerpoRechazar), async (c) => {
    await rechazarPedido({ ...c.req.valid('json'), pedidoId: c.req.param('id'), restauranteId: c.get('restauranteId') }, deps);
    return c.body(null, 204);
  });
