import { eq, inArray } from 'drizzle-orm';
import type { Deps } from '../../compartido/infraestructura/deps';
import { enLaZona } from '../../compartido/infraestructura/reloj';
import { platos, restaurantes } from './interno/esquema';
import { Horario } from './interno/horario';
import { rutasDeMenu } from './interno/rutas';

// #region api-de-menu
// Lo único de Menú que otro módulo puede importar.
export interface PlatoParaPedido { platoId: string; restauranteId: string; nombre: string; precioCentavos: number; disponible: boolean }
export interface RestauranteParaPedido {
  id: string; nombre: string; minimoCentavos: number; tarifaPorKmCentavos: number; ubicacion: { latitud: number; longitud: number };
  /** La regla del horario se queda en Menú: aquí solo se pregunta. */
  abiertoA(momento: Date): boolean;
}

/** Lo que se cobra se pregunta siempre a la base, no a la caché. */
export const crearMenu = ({ db, ...deps }: Deps) => ({
  async platos(ids: string[]): Promise<PlatoParaPedido[]> {
    const filas = await db.select().from(platos).where(inArray(platos.id, ids));
    return filas.map((f) => ({ platoId: f.id, restauranteId: f.restauranteId, nombre: f.nombre, precioCentavos: f.precioCentavos, disponible: f.disponible }));
  },
  async restaurante(id: string): Promise<RestauranteParaPedido | null> {
    const [r] = await db.select().from(restaurantes).where(eq(restaurantes.id, id));
    return r ? {
      id: r.id, nombre: r.nombre, minimoCentavos: r.minimoCentavos, tarifaPorKmCentavos: r.tarifaPorKmCentavos, ubicacion: { latitud: r.latitud, longitud: r.longitud },
      abiertoA: (momento) => Horario.de(r.franjas).abiertoA(enLaZona(momento, r.zona)),
    } : null;
  },
  rutas: () => rutasDeMenu({ db, ...deps }),
});
export type Menu = ReturnType<typeof crearMenu>;
// #endregion api-de-menu
