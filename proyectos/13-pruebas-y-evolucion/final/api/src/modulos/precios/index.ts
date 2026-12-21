import { asc, eq } from 'drizzle-orm';
import { Hono } from 'hono';
import { z } from 'zod';
import type { Deps } from '../../compartido/infraestructura/deps';
import { promociones } from './interno/esquema';
import { calcularPrecio, usos } from './interno/fachada';
import type { LineaConPrecio, Precio } from './interno/tipos';

export const crearPrecios = ({ db }: Pick<Deps, 'db'>) => {
  const de = (restauranteId: string) => db.select().from(promociones).where(eq(promociones.restauranteId, restauranteId)).orderBy(asc(promociones.nombre));
  return {
    /** El único camino para saber cuánto cuesta algo. Quien llama no sabe que por dentro hay dos. */
    calcular: async (p: { restauranteId: string; lineas: LineaConPrecio[] }): Promise<Precio> =>
      calcularPrecio({ lineas: p.lineas, promociones: (await de(p.restauranteId)).map((f) => f.regla) }),
    rutas: () => new Hono().get('/promociones/:restauranteId', async (c) => c.json((await de(z.uuid().parse(c.req.param('restauranteId')))).map(({ id, nombre }) => ({ id, nombre })))),
    usos: () => usos,
  };
};
export type Precios = ReturnType<typeof crearPrecios>;
