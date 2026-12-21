// Lecturas para la app: la lista de restaurantes y el menú de uno. Sin reglas, pero devuelven
// modelos de respuesta (datos planos), no entidades: así lo de afuera no depende del dominio.
import type { Restaurante } from '../dominio/restaurante';
import { RestauranteNoEncontrado } from './errores';
import type { CatalogoDeRestaurantes } from './puertos';

export interface RespuestaRestaurante {
  id: string;
  nombre: string;
  abre: number;
  cierra: number;
  minimoCentavos: number;
  menu: { id: string; nombre: string; precioCentavos: number }[];
}

const aRespuesta = (r: Restaurante): RespuestaRestaurante => ({
  id: r.id, nombre: r.nombre, abre: r.abre, cierra: r.cierra, minimoCentavos: r.minimo.centavos,
  menu: r.menu.map((p) => ({ id: p.id, nombre: p.nombre, precioCentavos: p.precio.centavos })),
});

export class ListarRestaurantes {
  constructor(private readonly restaurantes: CatalogoDeRestaurantes) {}
  async ejecutar(): Promise<RespuestaRestaurante[]> {
    return (await this.restaurantes.todos()).map(aRespuesta);
  }
}

export class VerRestaurante {
  constructor(private readonly restaurantes: CatalogoDeRestaurantes) {}
  async ejecutar({ restauranteId }: { restauranteId: string }): Promise<RespuestaRestaurante> {
    const r = await this.restaurantes.buscarPorId(restauranteId);
    if (!r) throw new RestauranteNoEncontrado(restauranteId);
    return aRespuesta(r);
  }
}
