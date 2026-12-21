import { RestauranteNoEncontrado } from '../dominio/errores';
import type { Restaurante } from '../dominio/modelo/restaurante';
import type { CatalogoDeRestaurantes } from './interfaces';
import type { DetalleDeRestaurante } from './tipos';

const aDetalle = (r: Restaurante): DetalleDeRestaurante => ({
  id: r.id, nombre: r.nombre, abre: r.abre, cierra: r.cierra, minimoCentavos: r.minimo.centavos, tarifaPorKmCentavos: r.tarifaPorKm.centavos,
  ubicacion: { latitud: r.ubicacion.latitud, longitud: r.ubicacion.longitud },
  menu: r.menu.map((p) => ({ id: p.id, nombre: p.nombre, precioCentavos: p.precio.centavos })),
});

export class VerRestaurantes {
  constructor(private readonly restaurantes: CatalogoDeRestaurantes) {}
  async todos() { return (await this.restaurantes.todos()).map(aDetalle); }
  async uno(restauranteId: string) {
    const r = await this.restaurantes.buscarPorId(restauranteId);
    if (!r) throw new RestauranteNoEncontrado(restauranteId);
    return aDetalle(r);
  }
}
