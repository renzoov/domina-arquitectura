import { Hono } from 'hono';
import { streamSSE } from 'hono/streaming';
import { z } from 'zod';
import type { Bus } from './compartido/infraestructura/bus';

// #region panel-en-vivo
/** Lo que puede ver un restaurante. Un evento pensado para otros módulos puede llevar datos que una pantalla no debería recibir:
 *  por eso la lista es explícita, y al navegador solo le llega el aviso de que algo cambió. */
const PUEDEN_SALIR = ['PedidoRealizado', 'PedidoCancelado', 'ComandaCreada', 'ComandaLista', 'RepartidorAsignado', 'EntregaCompletada'];

export const panelEnVivo = (bus: Bus) => new Hono().get('/eventos', (c) => {
  const restauranteId = z.uuid().parse(c.req.query('restaurante'));      // EventSource no manda cabeceras; en un sistema real saldría de la sesión
  return streamSSE(c, async (s) => {
    const dejarDeEscuchar = bus.alTodos((e) => {
      if ('restauranteId' in e && e.restauranteId === restauranteId && PUEDEN_SALIR.includes(e.tipo)) {
        s.writeSSE({ event: 'cambio', data: JSON.stringify({ tipo: e.tipo, pedidoId: e.pedidoId }) }).catch(() => {});
      }
    });
    s.onAbort(dejarDeEscuchar);
    while (!s.aborted) {                 // abierta hasta que el navegador se va; el latido evita que un proxy la corte
      await s.writeSSE({ event: 'latido', data: '' });
      await s.sleep(20_000);
    }
  });
});
// #endregion panel-en-vivo
