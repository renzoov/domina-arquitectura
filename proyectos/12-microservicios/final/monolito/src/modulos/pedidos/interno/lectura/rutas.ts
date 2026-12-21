import { Hono } from 'hono';
import { streamSSE } from 'hono/streaming';
import { comoCliente, comoSoporte, type Entorno } from '@pedidos/plataforma/http';
import type { DepsPedidos } from '../deps';
import { conLoQuePuedeHacer, paraSoporte, verSeguimiento } from './consultas';
import type { FilaDeSeguimiento } from './esquema';
import { temaDelPedido } from './proyeccion-seguimiento';

// #region en-vivo
export const rutasDeSeguimiento = (deps: DepsPedidos) => new Hono<Entorno>()
  .get('/:id', comoCliente, async (c) => c.json(await verSeguimiento({ pedidoId: c.req.param('id'), clienteId: c.get('clienteId') }, deps)))
  .get('/:id/soporte', comoSoporte, async (c) => c.json(await paraSoporte({ pedidoId: c.req.param('id') }, deps)))
  .get('/:id/vivo', async (c) => {
    const suyo = { pedidoId: c.req.param('id'), clienteId: c.req.query('cliente') ?? '' };        // EventSource no manda cabeceras
    await verSeguimiento(suyo, deps);                                                            // si no es suyo, un 404 y no se abre nada
    return streamSSE(c, async (s) => {
      const enviar = (f: ReturnType<typeof conLoQuePuedeHacer>) => s.writeSSE({ id: String(f.version), event: 'seguimiento', data: JSON.stringify(f) }).catch(() => {});
      const alCambiar = (f: FilaDeSeguimiento) => { void enviar(conLoQuePuedeHacer(f)); };
      s.onAbort(deps.avisos.al(temaDelPedido(suyo.pedidoId), alCambiar));      // primero escuchar
      // Después, cómo está. Se repite cada tanto: si se perdió un aviso, la pantalla se corrige sola, y si no, descarta lo que ya sabía.
      while (!s.aborted) { await enviar(await verSeguimiento(suyo, deps)); await s.sleep(20_000); }
    });
  });
// #endregion en-vivo
