import { and, asc, eq, ne } from 'drizzle-orm';
import { Hono } from 'hono';
import { streamSSE } from 'hono/streaming';
import { z } from 'zod';
import type { Deps } from '../../../../compartido/infraestructura/deps';
import { comoRestaurante, type Entorno } from '../../../../compartido/infraestructura/http';
import { consulta } from '../../../../compartido/infraestructura/pipeline';
import { filasDeCocina, type FilaDeCocina } from './esquema';
import { temaDeLaCocina } from './proyeccion-pantalla';

// #region pantalla
/** Ni agregado ni repositorio: una consulta con la forma de la pantalla. Leer no puede romper ninguna regla. */
export const pantallaDeCocina = consulta('pantalla-de-cocina', z.object({ restauranteId: z.uuid() }), async ({ restauranteId }, { db }: Deps) =>
  db.select().from(filasDeCocina)
    .where(and(eq(filasDeCocina.restauranteId, restauranteId), ne(filasDeCocina.estado, 'retirada')))
    .orderBy(asc(filasDeCocina.recibidaEn)).limit(200));
// #endregion pantalla

// #region cambios
export const rutasDeLectura = (deps: Deps) => new Hono<Entorno>()
  .get('/pantalla', comoRestaurante, async (c) => c.json(await pantallaDeCocina({ restauranteId: c.get('restauranteId') }, deps)))
  .get('/pantalla/cambios', (c) => {
    const restauranteId = z.uuid().parse(c.req.query('restaurante'));     // EventSource no manda cabeceras
    return streamSSE(c, async (s) => {
      const enviar = (fila: FilaDeCocina) => { s.writeSSE({ event: 'fila', data: JSON.stringify(fila) }).catch(() => {}); };
      s.onAbort(deps.avisos.al(temaDeLaCocina(restauranteId), enviar));
      while (!s.aborted) { await s.writeSSE({ event: 'latido', data: '' }); await s.sleep(20_000); }
    });
  });
// #endregion cambios
