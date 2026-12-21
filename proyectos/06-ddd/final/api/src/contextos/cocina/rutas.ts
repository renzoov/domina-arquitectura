import { Hono } from 'hono';
import type { Deps } from '../../compartido/infraestructura/deps';
import { comoRestaurante, type Entorno } from '../../compartido/infraestructura/http';
import { empezarComanda, marcarLista, verComandas } from './funcionalidades';

export const rutasDeCocina = (deps: Deps) => new Hono<Entorno>()
  .get('/mi-restaurante/comandas', comoRestaurante, async (c) => c.json(await verComandas({ restauranteId: c.get('restauranteId') }, deps)))
  .post('/mi-restaurante/comandas/:id/empezar', comoRestaurante, async (c) => {
    await empezarComanda({ comandaId: c.req.param('id'), restauranteId: c.get('restauranteId') }, deps);
    return c.body(null, 204);
  })
  .post('/mi-restaurante/comandas/:id/lista', comoRestaurante, async (c) => {
    await marcarLista({ comandaId: c.req.param('id'), restauranteId: c.get('restauranteId') }, deps);
    return c.body(null, 204);
  });
