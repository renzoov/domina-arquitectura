import { setTimeout as esperar } from 'node:timers/promises';
import { Hono } from 'hono';
import type { Pedido } from './pedidos';

const REPARTIDORES = ['Rosa', 'Manuel'];

/** Para simplificar, mira los pedidos del otro servicio. En un sistema real se enteraría por un evento. */
export function servicioDeReparto(pedidos: Map<string, Pedido>) {
  const entregas = new Map<string, string>(), ensayo = { demoraMs: 0, caido: false };
  const pasar = (id: string, desde: Pedido['estado'], hacia: Pedido['estado']) => { const p = pedidos.get(id); if (p?.estado !== desde) return false; p.estado = hacia; return true; };
  return new Hono()
    // curl -X POST localhost:4003/ensayo -H "content-type: application/json" -d "{\"caido\":true}"
    .post('/ensayo', async (c) => { Object.assign(ensayo, await c.req.json()); return c.json(ensayo); })
    .use(async (c, siguiente) => { await esperar(ensayo.demoraMs); return ensayo.caido ? c.json({ mensaje: 'Reparto no contesta' }, 503) : siguiente(); })
    .get('/restaurantes/:id/entregas', (c) => c.json([...pedidos.values()].filter((p) => p.restauranteId === c.req.param('id') && ['listo', 'en_camino'].includes(p.estado))
      .map((p) => ({ pedidoId: p.id, estado: p.estado, platos: p.lineas.length, repartidor: entregas.get(p.id) ?? null }))))
    .get('/entregas/:id', (c) => {
      const repartidor = entregas.get(c.req.param('id')), estado = pedidos.get(c.req.param('id'))?.estado;
      return repartidor ? c.json({ nombre: repartidor, etaMin: estado === 'entregado' ? 0 : 12 }) : c.json({ mensaje: 'Todavía no tiene repartidor' }, 404);
    })
    .post('/entregas/:id/enviar', (c) => {
      if (!pasar(c.req.param('id'), 'listo', 'en_camino')) return c.json({ mensaje: 'Ese pedido está en otro paso' }, 409);
      entregas.set(c.req.param('id'), REPARTIDORES[entregas.size % REPARTIDORES.length]!);
      return c.body(null, 204);
    })
    .post('/entregas/:id/completar', (c) => pasar(c.req.param('id'), 'en_camino', 'entregado') ? c.body(null, 204) : c.json({ mensaje: 'Ese pedido está en otro paso' }, 409));
}
