import { asc, eq } from 'drizzle-orm';
import type { CatalogoDeRestaurantes } from '../../../aplicacion/puertos/salida/catalogo-de-restaurantes';
import { Dinero } from '../../../aplicacion/dominio/dinero';
import { Restaurante } from '../../../aplicacion/dominio/restaurante';
import type { Db } from './conexion';
import { platos, restaurantes } from './esquema';

type FilaConPlatos = typeof restaurantes.$inferSelect & { platos: (typeof platos.$inferSelect)[] };

const aRestaurante = (f: FilaConPlatos) => new Restaurante(
  f.id, f.nombre, f.abre, f.cierra, Dinero.centavos(f.minimoCentavos),
  f.platos.map((p) => ({ id: p.id, nombre: p.nombre, precio: Dinero.centavos(p.precioCentavos) })),
  { latitud: f.latitud, longitud: f.longitud }, f.minutosDePreparacion,
);

export class CatalogoDeRestaurantesPostgres implements CatalogoDeRestaurantes {
  constructor(private readonly db: Db) {}

  async buscarPorId(id: string): Promise<Restaurante | null> {
    const fila = await this.db.query.restaurantes.findFirst({
      where: eq(restaurantes.id, id), with: { platos: { orderBy: asc(platos.nombre) } },
    });
    return fila ? aRestaurante(fila) : null;
  }

  async todos(): Promise<Restaurante[]> {
    const filas = await this.db.query.restaurantes.findMany({
      orderBy: asc(restaurantes.nombre), with: { platos: { orderBy: asc(platos.nombre) } },
    });
    return filas.map(aRestaurante);
  }
}
