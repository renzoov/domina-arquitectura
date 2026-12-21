import { Hono } from 'hono';
import { esquemaId, esquemaRealizarPedido } from './esquemas';
import { presentarPedido } from './presentar-pedido';
import type { ServiciosDeAplicacion } from './servicios';

export type Entorno = { Variables: { clienteId: string } };

// #region rutas-hono
export function rutasDePedidos({ realizar, cotizar, cancelar, ver, listar }: ServiciosDeAplicacion) {
  const r = new Hono<Entorno>();

  r.post('/pedidos', async (c) => {
    const peticion = esquemaRealizarPedido.parse(await c.req.json());
    return c.json(await realizar.ejecutar({ ...peticion, clienteId: c.get('clienteId') }), 201);
  });
  r.post('/cotizaciones', async (c) => {                      // la misma petición, sin guardar nada
    const peticion = esquemaRealizarPedido.parse(await c.req.json());
    return c.json(await cotizar.ejecutar({ ...peticion, clienteId: c.get('clienteId') }));
  });
  r.delete('/pedidos/:id', async (c) => {
    await cancelar.ejecutar({ pedidoId: esquemaId.parse(c.req.param('id')), clienteId: c.get('clienteId') });
    return c.body(null, 204);
  });
  r.get('/pedidos/:id', async (c) =>
    c.json(presentarPedido(await ver.ejecutar({ pedidoId: esquemaId.parse(c.req.param('id')), clienteId: c.get('clienteId') }))));
  r.get('/pedidos', async (c) => c.json(await listar.ejecutar(c.get('clienteId'))));

  return r;
}
// #endregion rutas-hono
