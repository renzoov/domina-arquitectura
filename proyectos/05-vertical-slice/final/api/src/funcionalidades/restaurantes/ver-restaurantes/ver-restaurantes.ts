import { asc, eq } from 'drizzle-orm';
import { Hono } from 'hono';
import { z } from 'zod';
import { RestauranteNoEncontrado } from '../../../dominio/errores';
import { platos, restaurantes } from '../../../infraestructura/esquema';
import type { Entorno } from '../../../infraestructura/http';
import { consulta } from '../../../infraestructura/pipeline';

const COLUMNAS = { id: true, nombre: true, abre: true, cierra: true, minimoCentavos: true } as const;

const listar = consulta('listar-restaurantes', z.object({}), (_p, { db }) =>
  db.query.restaurantes.findMany({ columns: COLUMNAS, orderBy: asc(restaurantes.nombre) }));

const verMenu = consulta('ver-menu', z.object({ id: z.uuid() }), async ({ id }, { db }) => {
  const r = await db.query.restaurantes.findFirst({
    where: eq(restaurantes.id, id), columns: COLUMNAS,
    with: { platos: { columns: { id: true, nombre: true, precioCentavos: true }, orderBy: asc(platos.nombre) } },
  });
  if (!r) throw new RestauranteNoEncontrado(id);
  return r;
});

export const rutasVerRestaurantes = new Hono<Entorno>()
  .get('/restaurantes', async (c) => c.json(await listar({}, c.get('deps'))))
  .get('/restaurantes/:id', async (c) => c.json(await verMenu({ id: c.req.param('id') }, c.get('deps'))));
