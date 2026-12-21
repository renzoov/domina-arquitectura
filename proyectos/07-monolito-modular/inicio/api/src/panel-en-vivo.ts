import { Hono } from 'hono';
import { streamSSE } from 'hono/streaming';
import { z } from 'zod';
import type { Bus } from './compartido/infraestructura/bus';
/** Lo que puede ver un restaurante. Un evento pensado para otros módulos puede llevar datos que una pantalla no debería recibir:
 *  por eso la lista es explícita, y al navegador solo le llega el aviso de que algo cambió. */
const PUEDEN_SALIR = ['PedidoRealizado', 'PedidoCancelado', 'ComandaCreada', 'ComandaLista', 'RepartidorAsignado', 'EntregaCompletada'];

export const panelEnVivo = (bus: Bus) => new Hono().get('/eventos', (c) => {
  const restauranteId = z.uuid().parse(c.req.query('restaurante'));      // EventSource no manda cabeceras; en un sistema real saldría de la sesión
  return streamSSE(c, async (s) => {
    // Falta: escuchar con `bus.alTodos` y mandar { event: 'cambio', data } solo si el evento es de este restaurante y está en PUEDEN_SALIR.
    // Al navegador le bastan el tipo y el pedidoId. Cuando se va (`s.onAbort`), hay que dejar de escuchar.
    void bus; void restauranteId; void PUEDEN_SALIR;
    while (!s.aborted) {                 // abierta hasta que el navegador se va; el latido evita que un proxy la corte
      await s.writeSSE({ event: 'latido', data: '' });
      await s.sleep(20_000);
    }
  });
});
