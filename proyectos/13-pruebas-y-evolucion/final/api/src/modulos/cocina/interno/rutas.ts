import { and, asc, eq, inArray } from 'drizzle-orm';
import { Hono } from 'hono';
import { z } from 'zod';
import { NoPermitidoAhora } from '../../../compartido/dominio/error-de-dominio';
import type { Deps } from '../../../compartido/infraestructura/deps';
import { comoRestaurante, type Entorno } from '../../../compartido/infraestructura/http';
import { anotar } from '../../../compartido/infraestructura/outbox';
import { comandas, outbox } from './esquema';

class ComandaEnOtroPaso extends NoPermitidoAhora {
  readonly codigo = 'comanda_en_otro_paso';
  constructor() { super('Esa comanda no está en ese paso'); }
}

/** Un transaction script: la regla está en el `where`. */
async function avanzar({ db, reloj }: Deps, pedidoId: string, restauranteId: string, hacia: 'en_preparacion' | 'lista') {
  await db.transaction(async (tx) => {
    const [c] = await tx.update(comandas).set({ estado: hacia })
      .where(and(eq(comandas.pedidoId, z.uuid().parse(pedidoId)), eq(comandas.restauranteId, restauranteId), eq(comandas.estado, hacia === 'lista' ? 'en_preparacion' : 'pendiente')))
      .returning();
    if (!c) throw new ComandaEnOtroPaso();
    const base = { version: 1 as const, pedidoId, restauranteId, ocurrioEn: reloj.ahora().toISOString() };
    const { clienteId, origen, destino } = c.encargo;
    await anotar(tx, outbox, hacia === 'lista' ? { ...base, tipo: 'ComandaLista', clienteId, origen, destino } : { ...base, tipo: 'ComandaEmpezada' });
  });
}

export const rutasDeCocina = (deps: Deps) => new Hono<Entorno>()
  .get('/comandas', comoRestaurante, async (c) => {
    const filas = await deps.db.select().from(comandas)
      .where(and(eq(comandas.restauranteId, c.get('restauranteId')), inArray(comandas.estado, ['pendiente', 'en_preparacion']))).orderBy(asc(comandas.creadaEn)).limit(50);
    return c.json(filas.map((f) => ({ pedidoId: f.pedidoId, estado: f.estado, lineas: f.encargo.lineas })));
  })
  .post('/comandas/:id/empezar', comoRestaurante, async (c) => { await avanzar(deps, c.req.param('id'), c.get('restauranteId'), 'en_preparacion'); return c.body(null, 204); })
  .post('/comandas/:id/lista', comoRestaurante, async (c) => { await avanzar(deps, c.req.param('id'), c.get('restauranteId'), 'lista'); return c.body(null, 204); });
