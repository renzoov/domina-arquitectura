import { Hono } from 'hono';
import { comoRestaurante, type Entorno } from '../../../compartido/infraestructura/http';
import { aceptarComanda, iniciarPreparacion, marcarComandaLista, type DepsCocina } from './comandos';

// #region rutas
// Cada ruta dice una intención. Responden 204, sin cuerpo: la pantalla se entera por su lado.
export const rutasDeComandos = (deps: DepsCocina) => new Hono<Entorno>()
  .post('/comandas/:id/aceptar', comoRestaurante, async (c) => { await aceptarComanda({ comandaId: c.req.param('id'), restauranteId: c.get('restauranteId') }, deps); return c.body(null, 204); })
  .post('/comandas/:id/iniciar', comoRestaurante, async (c) => { await iniciarPreparacion({ comandaId: c.req.param('id'), restauranteId: c.get('restauranteId') }, deps); return c.body(null, 204); })
  .post('/comandas/:id/lista', comoRestaurante, async (c) => { await marcarComandaLista({ comandaId: c.req.param('id'), restauranteId: c.get('restauranteId') }, deps); return c.body(null, 204); });
// #endregion rutas
