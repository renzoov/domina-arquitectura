import { and, asc, eq } from 'drizzle-orm';
import { Hono } from 'hono';
import { z } from 'zod';
import { NoEncontrado } from '../../../compartido/dominio/error-de-dominio';
import type { Deps } from '../../../compartido/infraestructura/deps';
import { comoRestaurante, cuerpo, type Entorno } from '../../../compartido/infraestructura/http';
import { platos, restaurantes } from './esquema';

class NoEstaEnElMenu extends NoEncontrado {
  readonly codigo = 'no_esta_en_el_menu';
  constructor(que: string) { super(`${que} no existe`); }
}
const RESUMEN = { id: restaurantes.id, nombre: restaurantes.nombre, minimoCentavos: restaurantes.minimoCentavos };
const PLATO = { id: platos.id, nombre: platos.nombre, precioCentavos: platos.precioCentavos, disponible: platos.disponible };

// #region rutas
// Un CRUD: las rutas validan y consultan. No hay repositorio ni agregado, porque no hay reglas que proteger.
const esquemaPlato = z.object({ nombre: z.string().trim().min(1).max(80), precioCentavos: z.number().int().positive(), disponible: z.boolean() });
const cambiosDelPlato = esquemaPlato.partial();

export const rutasDeMenu = ({ db }: Pick<Deps, 'db'>) => new Hono<Entorno>()
  .get('/restaurantes', async (c) => c.json(await db.select(RESUMEN).from(restaurantes).orderBy(asc(restaurantes.nombre))))
  .get('/restaurantes/:id', async (c) => {
    const id = z.uuid().parse(c.req.param('id'));
    const [r] = await db.select(RESUMEN).from(restaurantes).where(eq(restaurantes.id, id));
    if (!r) throw new NoEstaEnElMenu('Ese restaurante');
    return c.json({ ...r, platos: await db.select(PLATO).from(platos).where(eq(platos.restauranteId, id)).orderBy(asc(platos.nombre)) });
  })
  .post('/platos', comoRestaurante, cuerpo(esquemaPlato), async (c) => {
    const [p] = await db.insert(platos).values({ ...esquemaPlato.parse(c.req.valid('json')), restauranteId: c.get('restauranteId') }).returning(PLATO);
    return c.json(p!, 201);
  })
  .patch('/platos/:id', comoRestaurante, cuerpo(cambiosDelPlato), async (c) => {
    const cambios = cambiosDelPlato.refine((x) => Object.keys(x).length > 0).parse(c.req.valid('json'));
    const [p] = await db.update(platos).set(cambios)
      .where(and(eq(platos.id, z.uuid().parse(c.req.param('id'))), eq(platos.restauranteId, c.get('restauranteId')))).returning(PLATO);
    if (!p) throw new NoEstaEnElMenu('Ese plato');
    return c.json(p);
  });
// #endregion rutas
