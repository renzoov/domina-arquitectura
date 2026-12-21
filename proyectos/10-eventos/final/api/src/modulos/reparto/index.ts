import { and, asc, eq, isNull } from 'drizzle-orm';
import { Hono } from 'hono';
import { z } from 'zod';
import { comoRepartidor, comoRestaurante, type Entorno } from '../../compartido/infraestructura/http';
import { asignarPendientes, completarEntrega, crearEntrega, type DepsReparto } from './interno/entregas';
import { entregas, outbox, repartidores } from './interno/esquema';

export { mapasSimulados, type Mapas } from './interno/mapas';

export const crearReparto = (deps: DepsReparto) => ({
  rutas: () => new Hono<Entorno>()
    .get('/entregas', comoRestaurante, async (c) => c.json(await deps.db
      .select({ pedidoId: entregas.pedidoId, destino: entregas.destino, repartidor: repartidores.nombre }).from(entregas).leftJoin(repartidores, eq(repartidores.id, entregas.repartidorId))
      .where(and(eq(entregas.restauranteId, c.get('restauranteId')), isNull(entregas.completadaEn))).orderBy(asc(entregas.creadaEn)).limit(50)))
    // Lo que sigue es de la app del repartidor
    .get('/repartidores', async (c) => c.json(await deps.db.select({ id: repartidores.id, nombre: repartidores.nombre }).from(repartidores).orderBy(asc(repartidores.nombre)).limit(20)))
    .get('/mias', comoRepartidor, async (c) => c.json(await deps.db.select({ pedidoId: entregas.pedidoId, origen: entregas.origen, destino: entregas.destino }).from(entregas)
      .where(and(eq(entregas.repartidorId, c.get('repartidorId')), isNull(entregas.completadaEn)))))
    .post('/mias/:id/completar', comoRepartidor, async (c) => { await completarEntrega(deps, z.uuid().parse(c.req.param('id')), c.get('repartidorId')); return c.body(null, 204); }),
  suscribir() { deps.bus.al('ComandaLista', 'reparto', (e) => crearEntrega(deps, e)); },
  asignarPendientes: () => asignarPendientes(deps),
  outbox,
});
