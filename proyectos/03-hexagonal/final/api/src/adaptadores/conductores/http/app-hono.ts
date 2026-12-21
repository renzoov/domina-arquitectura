import { Hono } from 'hono';
import { bodyLimit } from 'hono/body-limit';
import type { ContentfulStatusCode } from 'hono/utils/http-status';
import { aCodigoHttp } from './errores-http';
import { CABECERA_CLIENTE, esquemaId, SIN_IDENTIFICAR } from './esquemas';
import type { PuertosDeEntrada } from './puertos-de-entrada';
import { rutasHonoDePedidos, type Entorno } from './rutas-hono-de-pedidos';

// #region app-hono
// Lo mismo que servidor-express.ts, con otro framework. Fíjate en lo que Express hacía sin que nadie
// lo pensara: el límite de 100 KB del cuerpo y la respuesta a un JSON roto aquí se escriben a mano.
export function crearAppHono({ gestionar, consultar, restaurantes }: PuertosDeEntrada) {
  const app = new Hono<Entorno>();
  app.get('/salud', (c) => c.json({ ok: true, servidor: 'hono' }));
  app.use('/api/*', bodyLimit({ maxSize: 100 * 1024 }), async (c, siguiente) => {
    const id = esquemaId.safeParse(c.req.header(CABECERA_CLIENTE));
    if (!id.success) return c.json(SIN_IDENTIFICAR, 401);
    c.set('clienteId', id.data);
    await siguiente();
  });
  app.route('/api', rutasHonoDePedidos(gestionar, consultar));
  app.get('/api/restaurantes', async (c) => c.json(await restaurantes.listar()));
  app.get('/api/restaurantes/:id', async (c) => c.json(await restaurantes.ver(esquemaId.parse(c.req.param('id')))));
  app.notFound((c) => c.json({ error: 'ruta_no_encontrada', mensaje: 'Esa ruta no existe' }, 404));
  app.onError((e, c) => {
    if (e instanceof SyntaxError) return c.json({ error: 'datos_invalidos', mensaje: 'El cuerpo no es JSON' }, 400);
    const { estado, cuerpo } = aCodigoHttp(e);
    return c.json(cuerpo, estado as ContentfulStatusCode);        // Hono tipa los códigos
  });
  return app;
}
// #endregion app-hono
