import { NoEncontrado } from '@pedidos/plataforma/error-de-dominio';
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
/** Una pantalla, una llamada. Las tres preguntas salen a la vez, y solo una es imprescindible: sin el pedido no hay nada que mostrar. */
export function crearBffDeSoporte({ partes }: { partes: Partes; log: Log }) {
  const app = new Hono<Entorno>()
    .get('/vivo', (c) => c.text('ok'))
    .get('/listo', (c) => c.text('ok'))
    .get('/api/soporte/pedidos/:id', comoSoporte, async (c) => {
      const id = z.uuid().parse(c.req.param('id')), agente = encodeURIComponent(c.get('agente'));
      // Falta: si uno de los tres no contesta, hoy no se ve nada. Solo el pedido es imprescindible. Lo demás puede faltar, y hay que decirlo:
      // `disponible: false` no es lo mismo que «no hay».
      const [pedido, pago, entrega] = await Promise.all([partes.pedido(id, agente), partes.pago(id, agente), partes.entrega(id, agente)]);
      if (!pedido) throw new NoExisteEsePedido();
      return c.json({ pedido, pago: { disponible: true as boolean, datos: pago }, entrega: { disponible: true as boolean, datos: entrega } });
    });
  app.onError((e, c) => { const r = traducirError(e); return c.json(r.cuerpo, r.estado); });
  return app;
}
export type AppDeSoporte = ReturnType<typeof crearBffDeSoporte>;
