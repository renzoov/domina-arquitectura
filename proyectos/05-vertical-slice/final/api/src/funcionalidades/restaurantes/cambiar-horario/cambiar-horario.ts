import { eq } from 'drizzle-orm';
import { Hono } from 'hono';
import { z } from 'zod';
import { HorarioInvalido, RestauranteNoEncontrado } from '../../../dominio/errores';
import { restaurantes } from '../../../infraestructura/esquema';
import { comoRestaurante, cuerpo, type Entorno } from '../../../infraestructura/http';
import { comando } from '../../../infraestructura/pipeline';

// #region cambiar-horario
const minutos = z.number().int().min(0).max(24 * 60);
const cuerpoHorario = z.object({ abre: minutos, cierra: minutos });

/** Un transaction script: una regla y una consulta. No necesita dominio. */
const cambiarHorario = comando('cambiar-horario', cuerpoHorario.extend({ restauranteId: z.uuid() }), async ({ restauranteId, abre, cierra }, { db }): Promise<void> => {
  if (abre === cierra) throw new HorarioInvalido();      // la regla; cierra < abre: cierra al día siguiente
  const r = await db.update(restaurantes).set({ abre, cierra })
    .where(eq(restaurantes.id, restauranteId)).returning({ id: restaurantes.id });
  if (r.length === 0) throw new RestauranteNoEncontrado(restauranteId);
});
// #endregion cambiar-horario

export const rutaCambiarHorario = new Hono<Entorno>().put('/mi-restaurante/horario', comoRestaurante, cuerpo(cuerpoHorario), async (c) => {
  await cambiarHorario({ ...c.req.valid('json'), restauranteId: c.get('restauranteId') }, c.get('deps'));
  return c.body(null, 204);
});
