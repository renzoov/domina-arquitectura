import type { PedidoNuevo } from '@pedidos/contratos-app';
import { Hono } from 'hono';
import { streamSSE } from 'hono/streaming';
import { armarSeguimiento } from './pantallas/seguimiento';
import { NoDisponible, NoEncontrado, Rechazado, type Servicios } from './servicios';
import { conSesion, type Entorno } from './sesion';

export function crearBff(servicios: Servicios, cadaMs = 500) {
  const { menu, pedidos } = servicios;
  // #region rutas-del-bff
  const app = new Hono<Entorno>().basePath('/bff').use(conSesion)
    .get('/pantallas/inicio', async (c) => c.json(await menu.restaurantes()))
    .get('/pantallas/menu/:id', async (c) => c.json(await menu.restaurante(c.req.param('id'))))
    .get('/pantallas/seguimiento/:id', async (c) => c.json(await armarSeguimiento(servicios, c.req.param('id'), c.get('clienteId'))))
    .get('/cupones/:codigo', async (c) => c.json(await pedidos.cupon(c.req.param('codigo'))))
    .post('/pedidos', async (c) => c.json(await pedidos.realizar(c.get('clienteId'), await c.req.json<PedidoNuevo>()), 201))
    .post('/pedidos/:id/cancelar', async (c) => { await pedidos.cancelar(c.req.param('id'), c.get('clienteId')); return c.body(null, 204); });
  // #endregion rutas-del-bff

  // #region en-vivo
  /** Manda la pantalla entera cada vez que cambia. Al reconectar, lo primero que llega es cómo está ahora. */
  app.get('/pantallas/seguimiento/:id/eventos', async (c) => {
    const id = c.req.param('id'), clienteId = c.get('clienteId');      // se leen ahora: con la respuesta ya abierta, la petición terminó
    const armar = () => armarSeguimiento(servicios, id, clienteId);
    let actual = JSON.stringify(await armar());                  // si no existe o no es suyo, falla aquí, antes de abrir nada
    return streamSSE(c, async (s) => {
      await s.writeSSE({ data: actual });
      while (!s.aborted) {
        await s.sleep(cadaMs);
        const nueva = await armar().then((p) => JSON.stringify(p), () => actual);      // un tropiezo no corta la conexión
        if (nueva !== actual) await s.writeSSE({ data: (actual = nueva) });
      }
    });
  });
  // #endregion en-vivo

  // #region errores
  /** Tres fallos distintos, tres pantallas distintas. */
  app.onError((e, c) => {
    if (e instanceof NoEncontrado) return c.json({ mensaje: e.message }, 404);
    if (e instanceof Rechazado) return c.json({ mensaje: e.message }, e.estado);
    if (e instanceof NoDisponible) return c.json({ mensaje: 'No pudimos consultarlo. Inténtalo de nuevo en un momento' }, 503);
    console.error(e);
    return c.json({ mensaje: 'Algo salió mal' }, 500);
  });
  // #endregion errores
  return app;
}
