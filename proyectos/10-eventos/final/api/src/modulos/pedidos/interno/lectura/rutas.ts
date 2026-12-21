import type { EventEmitter } from 'node:events';
import { Hono } from 'hono';
import { streamSSE } from 'hono/streaming';
import { comoCliente, type Entorno } from '../../../../compartido/infraestructura/http';
import type { DepsPedidos } from '../deps';
import { conLoQuePuedeHacer, verSeguimiento } from './consultas';
import type { FilaDeSeguimiento } from './esquema';

// #region en-vivo
export const rutasDeSeguimiento = (deps: DepsPedidos, cambios: EventEmitter) => new Hono<Entorno>()
  .get('/:id', comoCliente, async (c) => c.json(await verSeguimiento({ pedidoId: c.req.param('id'), clienteId: c.get('clienteId') }, deps)))
  .get('/:id/vivo', async (c) => {
    const suyo = { pedidoId: c.req.param('id'), clienteId: c.req.query('cliente') ?? '' };        // EventSource no manda cabeceras
    await verSeguimiento(suyo, deps);                                                            // si no es suyo, un 404 y no se abre nada
    return streamSSE(c, async (s) => {
      const enviar = (f: ReturnType<typeof conLoQuePuedeHacer>) => s.writeSSE({ id: String(f.version), event: 'seguimiento', data: JSON.stringify(f) }).catch(() => {});
      const alCambiar = (f: FilaDeSeguimiento) => { void enviar(conLoQuePuedeHacer(f)); };
      cambios.on(suyo.pedidoId, alCambiar);                             // primero escuchar
      s.onAbort(() => { cambios.off(suyo.pedidoId, alCambiar); });
      await enviar(await verSeguimiento(suyo, deps));                   // después, cómo está: lo que pasó durante un corte ya viene ahí
      while (!s.aborted) { await s.writeSSE({ event: 'latido', data: '' }); await s.sleep(20_000); }
    });
  });
// #endregion en-vivo
