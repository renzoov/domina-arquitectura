import { and, asc, eq, sql } from 'drizzle-orm';
import { Hono } from 'hono';
import { z } from 'zod';
import { NoEncontrado } from '../../../compartido/dominio/error-de-dominio';
import type { Tx } from '../../../compartido/infraestructura/db';
import type { Deps } from '../../../compartido/infraestructura/deps';
import { comoRestaurante, cuerpo, type Entorno } from '../../../compartido/infraestructura/http';
import { leyendo } from '../../../compartido/infraestructura/replica';
import { cartaEnCache } from './carta-en-cache';
import { platos, restaurantes } from './esquema';

class NoEstaEnElMenu extends NoEncontrado {
  readonly codigo = 'no_esta_en_el_menu';
  constructor(que: string) { super(`${que} no existe`); }
}
const RESUMEN = { id: restaurantes.id, nombre: restaurantes.nombre, minimoCentavos: restaurantes.minimoCentavos };
const PLATO = { id: platos.id, nombre: platos.nombre, precioCentavos: platos.precioCentavos, disponible: platos.disponible };

// #region rutas
// Sigue siendo un CRUD: las rutas validan y consultan. Lo nuevo es que la carta se guarda cerca, porque se lee mil veces por cada cambio.
const esquemaPlato = z.object({ nombre: z.string().trim().min(1).max(80), precioCentavos: z.number().int().positive(), disponible: z.boolean() });
const cambiosDelPlato = esquemaPlato.partial();

export function rutasDeMenu(deps: Deps) {
  const { db } = deps;
  /** De la principal: si la caché se llenara desde una réplica atrasada, el plato viejo se quedaría cinco minutos. */
  const cartas = cartaEnCache(deps, async (id) => {
    const [r] = await db.select({ ...RESUMEN, version: restaurantes.versionDeLaCarta }).from(restaurantes).where(eq(restaurantes.id, id));
    return r ? { ...r, platos: await db.select(PLATO).from(platos).where(eq(platos.restauranteId, id)).orderBy(asc(platos.nombre)) } : null;
  });
  const subirVersion = (tx: Tx, id: string) => tx.update(restaurantes).set({ versionDeLaCarta: sql`${restaurantes.versionDeLaCarta} + 1` }).where(eq(restaurantes.id, id));

  return new Hono<Entorno>()
    .get('/restaurantes', async (c) => c.json(await leyendo(c, deps, (de) => de.select(RESUMEN).from(restaurantes).orderBy(asc(restaurantes.nombre)))))
    // #region cache-http
    .get('/restaurantes/:id', async (c) => {
      const carta = await cartas.leer(z.uuid().parse(c.req.param('id')));
      if (!carta) throw new NoEstaEnElMenu('Ese restaurante');
      const etiqueta = `"carta-${carta.version}"`;
      c.header('Cache-Control', 'public, max-age=10, stale-while-revalidate=60');
      c.header('ETag', etiqueta);
      if (c.req.header('if-none-match') === etiqueta) return c.body(null, 304) as never;       // la app recibe su copia, como si fuera un 200
      return c.json(carta);
    })
    // #endregion cache-http
    .post('/platos', comoRestaurante, cuerpo(esquemaPlato), async (c) => {
      const datos = esquemaPlato.parse(c.req.valid('json')), restauranteId = c.get('restauranteId');
      const [p] = await db.transaction(async (tx) => { await subirVersion(tx, restauranteId); return tx.insert(platos).values({ ...datos, restauranteId }).returning(PLATO); });
      await cartas.olvidar(restauranteId);
      return c.json(p!, 201);
    })
    .patch('/platos/:id', comoRestaurante, cuerpo(cambiosDelPlato), async (c) => {
      const cambios = cambiosDelPlato.refine((x) => Object.keys(x).length > 0).parse(c.req.valid('json')), restauranteId = c.get('restauranteId');
      const [p] = await db.transaction(async (tx) => {
        await subirVersion(tx, restauranteId);
        return tx.update(platos).set(cambios).where(and(eq(platos.id, z.uuid().parse(c.req.param('id'))), eq(platos.restauranteId, restauranteId))).returning(PLATO);
      });
      if (!p) throw new NoEstaEnElMenu('Ese plato');
      await cartas.olvidar(restauranteId);                     // primero se guarda, después se olvida
      return c.json(p);
    });
}
// #endregion rutas
