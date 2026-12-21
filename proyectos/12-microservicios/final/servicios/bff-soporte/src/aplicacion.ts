import { NoDisponible, NoEncontrado } from '@pedidos/plataforma/error-de-dominio';
import { comoSoporte, traducirError, type Entorno } from '@pedidos/plataforma/http';
import type { Log } from '@pedidos/plataforma/deps';
import { Hono } from 'hono';
import { z } from 'zod';
import type { Partes } from './partes';

export { crearPartes, type Pedir } from './partes';

class NoExisteEsePedido extends NoEncontrado {
  readonly codigo = 'pedido_no_encontrado';
  constructor() { super('No existe ese pedido'); }
}
class PedidosNoContesta extends NoDisponible {
  readonly codigo = 'ocupado';
  constructor() { super('No pudimos consultar el pedido. Inténtalo en unos segundos'); }
}

// #region componer
/** Una pantalla, una llamada. Las tres preguntas salen a la vez, y solo una es imprescindible: sin el pedido no hay nada que mostrar. */
export function crearBffDeSoporte({ partes, log }: { partes: Partes; log: Log }) {
  const parte = <T>(nombre: string, r: PromiseSettledResult<T>) => {
    if (r.status === 'fulfilled') return { disponible: true as const, datos: r.value };
    log.error({ nombre, error: String(r.reason) }, 'una parte de la pantalla no está');
    return { disponible: false as const, datos: null };                  // «no se sabe» no es lo mismo que «no hay»
  };
  const app = new Hono<Entorno>()
    .get('/vivo', (c) => c.text('ok'))
    .get('/listo', (c) => c.text('ok'))
    .get('/api/soporte/pedidos/:id', comoSoporte, async (c) => {
      const id = z.uuid().parse(c.req.param('id')), agente = encodeURIComponent(c.get('agente'));
      const [pedido, pago, entrega] = await Promise.allSettled([partes.pedido(id, agente), partes.pago(id, agente), partes.entrega(id, agente)]);
      if (pedido.status === 'rejected') throw new PedidosNoContesta();
      if (!pedido.value) throw new NoExisteEsePedido();
      return c.json({ pedido: pedido.value, pago: parte('pagos', pago), entrega: parte('reparto', entrega) });
    });
  app.onError((e, c) => { const r = traducirError(e); return c.json(r.cuerpo, r.estado); });
  return app;
}
// #endregion componer
export type AppDeSoporte = ReturnType<typeof crearBffDeSoporte>;
