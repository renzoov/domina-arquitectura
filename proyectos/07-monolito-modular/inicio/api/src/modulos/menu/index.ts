import { eq, inArray } from 'drizzle-orm';
import type { Deps } from '../../compartido/infraestructura/deps';
import { enLaZona } from '../../compartido/infraestructura/reloj';
import { platos, restaurantes } from './interno/esquema';
import { Horario } from './interno/horario';
import { rutasDeMenu } from './interno/rutas';
import { porEscribir } from '../../compartido/dominio/por-escribir';
// Lo único de Menú que otro módulo puede importar.
export interface PlatoParaPedido { platoId: string; restauranteId: string; nombre: string; precioCentavos: number; disponible: boolean }
export interface RestauranteParaPedido {
  id: string; nombre: string; minimoCentavos: number; tarifaPorKmCentavos: number; ubicacion: { latitud: number; longitud: number };
  /** La regla del horario se queda en Menú: aquí solo se pregunta. */
  abiertoA(momento: Date): boolean;
}

export const crearMenu = ({ db }: Pick<Deps, 'db'>) => ({
  /** Todos los platos en una sola consulta, con los datos de PlatoParaPedido y ninguno más. */
  async platos(_ids: string[]): Promise<PlatoParaPedido[]> {
    return porEscribir('Menu.platos');
  },
  /** null si no existe. El horario se queda aquí: `abiertoA` usa Horario y enLaZona. */
  async restaurante(_id: string): Promise<RestauranteParaPedido | null> {
    return porEscribir('Menu.restaurante');
  },
  rutas: () => rutasDeMenu({ db }),
});
export type Menu = ReturnType<typeof crearMenu>;
