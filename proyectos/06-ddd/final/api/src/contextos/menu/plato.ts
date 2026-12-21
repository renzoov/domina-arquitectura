import { and, eq } from 'drizzle-orm';
import { ErrorDeDominio, NoEncontrado } from '../../compartido/dominio/error-de-dominio';
import type { Db } from '../../compartido/infraestructura/db';
import { platos } from './esquema';

export class PrecioInvalido extends ErrorDeDominio {
  readonly codigo = 'precio_invalido';
  constructor() { super('El precio tiene que ser mayor que cero'); }
}
export class PlatoNoEncontrado extends NoEncontrado {
  readonly codigo = 'plato_no_encontrado';
  constructor() { super('Ese plato no está en tu menú'); }
}

// #region plato
/** Active record: una fila con sus reglas. Menú es de soporte, y con esto alcanza. */
export class Plato {
  private constructor(private readonly db: Db, private readonly datos: typeof platos.$inferSelect) {}

  static async buscar(db: Db, id: string, restauranteId: string): Promise<Plato> {
    const [f] = await db.select().from(platos).where(and(eq(platos.id, id), eq(platos.restauranteId, restauranteId)));
    if (!f) throw new PlatoNoEncontrado();
    return new Plato(db, f);
  }

  cambiarPrecio(centavos: number) {
    if (centavos <= 0) throw new PrecioInvalido();
    this.datos.precioCentavos = centavos;
  }
  marcarAgotado(agotado: boolean) { this.datos.agotado = agotado; }

  async guardar() {
    const { id, ...cambios } = this.datos;
    await this.db.update(platos).set(cambios).where(eq(platos.id, id));
  }
}
// #endregion plato
