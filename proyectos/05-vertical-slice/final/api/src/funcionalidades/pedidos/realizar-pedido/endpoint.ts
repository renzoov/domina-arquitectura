import { Hono } from 'hono';
import { comoCliente, cuerpo, type Entorno } from '../../../infraestructura/http';
import { realizarPedido } from './handler';
import { cuerpoRealizar } from './peticion';

// #region endpoint
export const rutaRealizarPedido = new Hono<Entorno>().post('/pedidos', comoCliente, cuerpo(cuerpoRealizar), async (c) => {
  const r = await realizarPedido({ ...c.req.valid('json'), clienteId: c.get('clienteId') }, c.get('deps'));
  return c.json(r, 201);
});
// #endregion endpoint
