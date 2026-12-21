import { Hono } from 'hono';
import { bodyLimit } from 'hono/body-limit';
import type { ContentfulStatusCode } from 'hono/utils/http-status';
import { aCodigoHttp } from './errores-http';
import { CABECERA_CLIENTE, esquemaId, SIN_IDENTIFICAR } from './esquemas';
import { rutasDePedidos, type Entorno } from './rutas-hono';
import type { ServiciosDeAplicacion } from './servicios';

// #region app-hono
export function crearAppHono(servicios: ServiciosDeAplicacion) {
  const app = new Hono<Entorno>();
  app.get('/salud', (c) => c.json({ ok: true }));
  app.use('/api/*', bodyLimit({ maxSize: 100 * 1024 }), async (c, siguiente) => {
    const id = esquemaId.safeParse(c.req.header(CABECERA_CLIENTE));
    if (!id.success) return c.json(SIN_IDENTIFICAR, 401);
    c.set('clienteId', id.data);
    await siguiente();
  });
  app.route('/api', rutasDePedidos(servicios));
  app.get('/api/restaurantes', async (c) => c.json(await servicios.restaurantes.todos()));
  app.get('/api/restaurantes/:id', async (c) => c.json(await servicios.restaurantes.uno(esquemaId.parse(c.req.param('id')))));
  app.notFound((c) => c.json({ error: 'ruta_no_encontrada', mensaje: 'Esa ruta no existe' }, 404));
  app.onError((e, c) => {
    if (e instanceof SyntaxError) return c.json({ error: 'datos_invalidos', mensaje: 'El cuerpo no es JSON' }, 400);
    const { estado, cuerpo } = aCodigoHttp(e);
    return c.json(cuerpo, estado as ContentfulStatusCode);
  });
  return app;
}
// #endregion app-hono
