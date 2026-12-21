import { RestauranteNoEncontrado } from './dominio/errores';
import type { Restaurante } from './dominio/restaurante';
import type { ConsultarRestaurantes, DetalleDeRestaurante } from './puertos/entrada/consultar-restaurantes';
import type { CatalogoDeRestaurantes } from './puertos/salida/catalogo-de-restaurantes';

const aDetalle = (r: Restaurante): DetalleDeRestaurante => ({
  id: r.id, nombre: r.nombre, abre: r.abre, cierra: r.cierra, minimoCentavos: r.minimo.centavos,
  menu: r.menu.map((p) => ({ id: p.id, nombre: p.nombre, precioCentavos: p.precio.centavos })),
});

export class ConsultaDeRestaurantesApp implements ConsultarRestaurantes {
  constructor(private readonly restaurantes: CatalogoDeRestaurantes) {}
  async listar() { return (await this.restaurantes.todos()).map(aDetalle); }
  async ver(restauranteId: string) {
    const r = await this.restaurantes.buscarPorId(restauranteId);
    if (!r) throw new RestauranteNoEncontrado(restauranteId);
    return aDetalle(r);
  }
}
