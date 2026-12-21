import { comoRepartidor, comoRestaurante, comoSoporte, type Entorno } from '@pedidos/plataforma/http';
import { and, asc, eq, isNull } from 'drizzle-orm';
import { Hono } from 'hono';
import { validator } from 'hono/validator';
import { z } from 'zod';
import { completarEntrega, type DepsReparto } from './entregas';
import { entregas, repartidores } from './esquema';

const cuerpoCompletar = z.object({ en: z.iso.datetime().optional() });

export const rutasDeReparto = (deps: DepsReparto) => new Hono<Entorno>()
  .get('/entregas', comoRestaurante, async (c) => c.json(await deps.db
    .select({ pedidoId: entregas.pedidoId, destino: entregas.destino, repartidor: repartidores.nombre }).from(entregas).leftJoin(repartidores, eq(repartidores.id, entregas.repartidorId))
    .where(and(eq(entregas.restauranteId, c.get('restauranteId')), isNull(entregas.completadaEn))).orderBy(asc(entregas.creadaEn)).limit(50)))
  .get('/entregas/:id', comoSoporte, async (c) => {
    const [entrega] = await deps.db.select({ repartidor: repartidores.nombre, creadaEn: entregas.creadaEn, completadaEn: entregas.completadaEn })
      .from(entregas).leftJoin(repartidores, eq(repartidores.id, entregas.repartidorId)).where(eq(entregas.pedidoId, z.uuid().parse(c.req.param('id'))));
    return entrega ? c.json(entrega) : c.json({ error: 'sin_entrega', mensaje: 'Todavía no hay una entrega' }, 404);
  })
  // Lo que sigue es de la app del repartidor
  .get('/repartidores', async (c) => c.json(await deps.db.select({ id: repartidores.id, nombre: repartidores.nombre }).from(repartidores).orderBy(asc(repartidores.nombre)).limit(20)))
  .get('/mias', comoRepartidor, async (c) => c.json(await deps.db.select({ pedidoId: entregas.pedidoId, origen: entregas.origen, destino: entregas.destino }).from(entregas)
    .where(and(eq(entregas.repartidorId, c.get('repartidorId')), isNull(entregas.completadaEn)))))
  .post('/mias/:id/completar', comoRepartidor, validator('json', (v) => cuerpoCompletar.parse(v)), async (c) => {
    const { en } = c.req.valid('json');
    await completarEntrega(deps, z.uuid().parse(c.req.param('id')), c.get('repartidorId'), en ? new Date(en) : undefined);
    return c.body(null, 204);
  });
