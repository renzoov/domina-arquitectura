import { and, count, eq, ne, sql, sum } from 'drizzle-orm';
import { Hono } from 'hono';
import { z } from 'zod';
import { pedidos } from '../../../infraestructura/esquema';
import { comoRestaurante, filtros, type Entorno } from '../../../infraestructura/http';
import { consulta } from '../../../infraestructura/pipeline';

const query = z.object({ dia: z.iso.date() });

// #region panel
const panelDelDia = consulta('panel-del-dia', query.extend({ restauranteId: z.uuid() }), ({ restauranteId, dia }, { db, reloj }) => {
  const enLaZona = sql`(${pedidos.creadoEn} at time zone ${reloj.zona})`;      // la hora del restaurante, no la del servidor
  return db.select({
      hora: sql<number>`extract(hour from ${enLaZona})::int`.as('hora'),
      pedidos: count(),
      ventasCentavos: sum(pedidos.totalCentavos).mapWith(Number),
    })
    .from(pedidos)
    .where(and(eq(pedidos.restauranteId, restauranteId), ne(pedidos.estado, 'cancelado'), sql`${enLaZona}::date = ${dia}::date`))
    .groupBy(sql`hora`).orderBy(sql`hora`);
});
// #endregion panel

export const rutaPanelDelDia = new Hono<Entorno>().get('/mi-restaurante/panel', comoRestaurante, filtros(query), async (c) =>
  c.json(await panelDelDia({ ...c.req.valid('query'), restauranteId: c.get('restauranteId') }, c.get('deps'))));
