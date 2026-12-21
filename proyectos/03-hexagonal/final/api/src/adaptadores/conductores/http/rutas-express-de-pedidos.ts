import { Router } from 'express';
import type { ConsultarPedidos } from '../../../aplicacion/puertos/entrada/consultar-pedidos';
import type { GestionarPedidos } from '../../../aplicacion/puertos/entrada/gestionar-pedidos';
import { esquemaId, esquemaRealizarPedido } from './esquemas';
import { presentarPedido } from './presentar-pedido';

// #region rutas-express
export function rutasExpressDePedidos(gestionar: GestionarPedidos, consultar: ConsultarPedidos): Router {
  const r = Router();

  r.post('/pedidos', async (req, res) => {
    const peticion = esquemaRealizarPedido.parse(req.body);                             // 1. traduce la petición
    const pedido = await gestionar.realizar({ ...peticion, clienteId: req.clienteId }); // 2. llama al puerto
    res.status(201).json(pedido);                                                       // 3. traduce el resultado
  });

  r.delete('/pedidos/:id', async (req, res) => {
    await gestionar.cancelar(esquemaId.parse(req.params.id), req.clienteId);
    res.status(204).end();
  });

  r.get('/pedidos/:id', async (req, res) => {
    res.json(presentarPedido(await consultar.ver(esquemaId.parse(req.params.id), req.clienteId)));
  });

  r.get('/pedidos', async (req, res) => { res.json(await consultar.listar(req.clienteId)); });

  return r;
}
// #endregion rutas-express
