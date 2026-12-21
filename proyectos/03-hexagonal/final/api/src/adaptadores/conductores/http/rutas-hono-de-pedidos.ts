import { Hono } from 'hono';
import type { ConsultarPedidos } from '../../../aplicacion/puertos/entrada/consultar-pedidos';
import type { GestionarPedidos } from '../../../aplicacion/puertos/entrada/gestionar-pedidos';
import { esquemaId, esquemaRealizarPedido } from './esquemas';
import { presentarPedido } from './presentar-pedido';

export type Entorno = { Variables: { clienteId: string } };

// #region rutas-hono
export function rutasHonoDePedidos(gestionar: GestionarPedidos, consultar: ConsultarPedidos) {
  const r = new Hono<Entorno>();

  r.post('/pedidos', async (c) => {
    const peticion = esquemaRealizarPedido.parse(await c.req.json());
    return c.json(await gestionar.realizar({ ...peticion, clienteId: c.get('clienteId') }), 201);
  });

  r.delete('/pedidos/:id', async (c) => {
    await gestionar.cancelar(esquemaId.parse(c.req.param('id')), c.get('clienteId'));
    return c.body(null, 204);
  });

  r.get('/pedidos/:id', async (c) =>
    c.json(presentarPedido(await consultar.ver(esquemaId.parse(c.req.param('id')), c.get('clienteId')))));

  r.get('/pedidos', async (c) => c.json(await consultar.listar(c.get('clienteId'))));

  return r;
}
// #endregion rutas-hono
