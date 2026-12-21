import { asc, eq, inArray } from 'drizzle-orm';
import type { Db } from '../../compartido/infraestructura/db';
import { platos, restaurantes } from './esquema';

// #region publico
// Cliente-proveedor: Menú publica esto porque Pedidos lo pidió. Es lo único de Menú que otros contextos pueden importar.
export interface RestauranteDelMenu {
  id: string; nombre: string; zona: string;
  franjas: { dia: number; abre: number; cierra: number }[];
  minimoCentavos: number; tarifaPorKmCentavos: number;
  ubicacion: { latitud: number; longitud: number };
}
export interface PlatoDelMenu { platoId: string; restauranteId: string; nombre: string; precioCentavos: number; agotado: boolean }

export interface Menu {
  restaurante(id: string): Promise<RestauranteDelMenu | null>;
  platos(ids: string[]): Promise<PlatoDelMenu[]>;
}
// #endregion publico

export const crearMenu = (db: Db): Menu => ({
  async restaurante(id) {
    const [f] = await db.select().from(restaurantes).where(eq(restaurantes.id, id));
    if (!f) return null;
    const { latitud, longitud, ...datos } = f;
    return { ...datos, ubicacion: { latitud, longitud } };
  },
  async platos(ids) {
    return db.select({ platoId: platos.id, restauranteId: platos.restauranteId, nombre: platos.nombre, precioCentavos: platos.precioCentavos, agotado: platos.agotado })
      .from(platos).where(inArray(platos.id, ids)).orderBy(asc(platos.nombre));
  },
});
