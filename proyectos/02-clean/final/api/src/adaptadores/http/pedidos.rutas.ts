import { Router, type Request } from 'express';
import type { CancelarPedido } from '../../aplicacion/cancelar-pedido';
import type { ListarPedidos } from '../../aplicacion/listar-pedidos';
import type { RealizarPedido } from '../../aplicacion/realizar-pedido';
import type { VerPedido } from '../../aplicacion/ver-pedido';
import { esquemaId, esquemaRealizarPedido } from './esquemas';
import { presentarPedido } from './presentar-pedido';

// #region rutas-de-pedidos
export interface CasosDePedidos {
  realizar: RealizarPedido;
  cancelar: CancelarPedido;
  ver: VerPedido;
  listar: ListarPedidos;
}

/** El id del pedido de la URL y el cliente que pide: la petición que entienden ver y cancelar. */
const peticion = (req: Request) => ({ pedidoId: esquemaId.parse(req.params.id), clienteId: req.usuario.id });

export function rutasDePedidos(casos: CasosDePedidos): Router {
  const r = Router();

  // #region ruta-realizar
  r.post('/pedidos', async (req, res) => {
    const datos = esquemaRealizarPedido.parse(req.body);                          // 400 si falla (lo traduce el manejador)
    const r = await casos.realizar.ejecutar({ clienteId: req.usuario.id, ...datos });   // 409/422 si falla una regla
    res.status(201).json(r);
  });
  // #endregion ruta-realizar

  r.delete('/pedidos/:id', async (req, res) => {
    await casos.cancelar.ejecutar(peticion(req));
    res.status(204).end();
  });

  r.get('/pedidos/:id', async (req, res) => {
    res.json(presentarPedido(await casos.ver.ejecutar(peticion(req))));
  });

  r.get('/pedidos', async (req, res) => {
    res.json(await casos.listar.ejecutar({ clienteId: req.usuario.id }));
  });

  return r;
}
// #endregion rutas-de-pedidos
