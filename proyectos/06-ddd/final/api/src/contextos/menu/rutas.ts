import { asc, eq } from 'drizzle-orm';
import { Hono } from 'hono';
import { z } from 'zod';
import { NoEncontrado } from '../../compartido/dominio/error-de-dominio';
import type { Deps } from '../../compartido/infraestructura/deps';
import { comoRestaurante, cuerpo, type Entorno } from '../../compartido/infraestructura/http';
import { comando, consulta } from '../../compartido/infraestructura/pipeline';
import { platos, restaurantes } from './esquema';
import { Plato } from './plato';

class RestauranteNoEncontrado extends NoEncontrado {
  readonly codigo = 'restaurante_no_encontrado';
  constructor() { super('Ese restaurante no existe'); }
}

const RESUMEN = { id: restaurantes.id, nombre: restaurantes.nombre, minimoCentavos: restaurantes.minimoCentavos };

const listar = consulta('listar-restaurantes', z.object({}), async (_p, { db }: Deps) => db.select(RESUMEN).from(restaurantes).orderBy(asc(restaurantes.nombre)));

const verMenu = consulta('ver-menu', z.object({ id: z.uuid() }), async ({ id }, { db }: Deps) => {
  const [r] = await db.select(RESUMEN).from(restaurantes).where(eq(restaurantes.id, id));
  if (!r) throw new RestauranteNoEncontrado();
  const susPlatos = await db.select({ id: platos.id, nombre: platos.nombre, precioCentavos: platos.precioCentavos, agotado: platos.agotado })
    .from(platos).where(eq(platos.restauranteId, id)).orderBy(asc(platos.nombre));
  return { ...r, platos: susPlatos };
});

const cuerpoPlato = z.object({ precioCentavos: z.number().int().optional(), agotado: z.boolean().optional() });
const editarPlato = comando('editar-plato', cuerpoPlato.extend({ id: z.uuid(), restauranteId: z.uuid() }), async (p, { db }: Deps): Promise<void> => {
  const plato = await Plato.buscar(db, p.id, p.restauranteId);
  if (p.precioCentavos !== undefined) plato.cambiarPrecio(p.precioCentavos);
  if (p.agotado !== undefined) plato.marcarAgotado(p.agotado);
  await plato.guardar();
});

export const rutasDeMenu = (deps: Deps) => new Hono<Entorno>()
  .get('/restaurantes', async (c) => c.json(await listar({}, deps)))
  .get('/restaurantes/:id', async (c) => c.json(await verMenu({ id: c.req.param('id') }, deps)))
  .patch('/mi-restaurante/platos/:id', comoRestaurante, cuerpo(cuerpoPlato), async (c) => {
    await editarPlato({ ...c.req.valid('json'), id: c.req.param('id'), restauranteId: c.get('restauranteId') }, deps);
    return c.body(null, 204);
  });
