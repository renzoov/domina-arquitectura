import { Hono } from 'hono';
import { HTTPException } from 'hono/http-exception';
import { comoCliente, comoRestaurante, comoSoporte, cuerpo, type Entorno } from '../../../compartido/infraestructura/http';
import { limitarPorCliente } from '../../../compartido/infraestructura/limites';
import { leyendo } from '../../../compartido/infraestructura/replica';
import type { DepsPedidos } from './deps';
import { aceptarPedido, cancelarPedido, cuerpoAceptar, cuerpoRechazar, pagarPedido, rechazarPedido } from './funcionalidades/cambiar-pedido';
import { pedirUnaVez } from './funcionalidades/pedir-una-vez';
import { cuerpoRealizar } from './funcionalidades/realizar-pedido';
import { misPedidos, pedidosPorResponder } from './lectura/consultas';
import { procesosAbiertos } from './saga';

export const rutasDePedidos = (deps: DepsPedidos) => new Hono<Entorno>()
  .post('/', comoCliente, limitarPorCliente(deps.memoria), cuerpo(cuerpoRealizar), async (c) => {
    const clave = c.req.header('idempotency-key');
    if (!clave || clave.length > 100) throw new HTTPException(400, { message: 'Falta la cabecera Idempotency-Key' });
    const hecho = await pedirUnaVez(clave, c.get('clienteId'), c.req.valid('json'), deps);
    return c.json(hecho, 201);
  })
  .get('/', comoCliente, async (c) => c.json(await leyendo(c, deps, (db) => misPedidos({ clienteId: c.get('clienteId') }, { ...deps, db }))))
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
