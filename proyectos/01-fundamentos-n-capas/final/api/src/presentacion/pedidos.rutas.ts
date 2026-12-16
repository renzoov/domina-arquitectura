import { Router } from 'express';
import { z } from 'zod';
import { cancelarPedido, listarPedidos, realizarPedido, verPedido } from '../negocio/pedidos.servicio';
import { aPedidoDto } from './dto';

// #region esquema-pedido
const EsquemaPedido = z.object({
  restauranteId: z.uuid(),
  platos: z.array(z.object({
    platoId: z.uuid(),
    cantidad: z.number().int().positive().max(50),
  })).min(1),
});
// #endregion esquema-pedido

const Id = z.uuid();

export const rutasDePedidos = Router();

// #region ruta-realizar
rutasDePedidos.post('/pedidos', async (req, res) => {
  const cuerpo = EsquemaPedido.parse(req.body);                 // forma, no reglas
  const pedido = await realizarPedido({ ...cuerpo, clienteId: req.clienteId });
  res.status(201).json(aPedidoDto(pedido));
});
// #endregion ruta-realizar

// #region rutas-cancelar-ver-listar
rutasDePedidos.post('/pedidos/:id/cancelar', async (req, res) => {
  res.json(aPedidoDto(await cancelarPedido(Id.parse(req.params.id), req.clienteId)));
});
rutasDePedidos.get('/pedidos/:id', async (req, res) => {
  res.json(aPedidoDto(await verPedido(Id.parse(req.params.id), req.clienteId)));
});
rutasDePedidos.get('/pedidos', async (req, res) => {
  res.json((await listarPedidos(req.clienteId)).map(aPedidoDto));
});
// #endregion rutas-cancelar-ver-listar
