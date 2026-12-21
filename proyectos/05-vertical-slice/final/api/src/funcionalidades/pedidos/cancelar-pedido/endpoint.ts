import { Hono } from 'hono';
import { comoCliente, type Entorno } from '../../../infraestructura/http';
import { cancelarPedido } from './handler';

// #region endpoint
export const rutaCancelarPedido = new Hono<Entorno>().delete('/pedidos/:id', comoCliente, async (c) => {
  await cancelarPedido({ pedidoId: c.req.param('id'), clienteId: c.get('clienteId') }, c.get('deps'));
  return c.body(null, 204);
});
// #endregion endpoint
