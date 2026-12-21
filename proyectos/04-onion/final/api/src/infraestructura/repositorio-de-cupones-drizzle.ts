import { CuponRechazado, type RepositorioDeCupones } from '@pedidos/nucleo';
import { Cupon, Dinero } from '@pedidos/nucleo/modelo';   // la entrada para repositorios
import { and, count, eq } from 'drizzle-orm';
import type { Db } from './conexion';
import { cupones, usosDeCupon } from './esquema';

// #region repositorio-de-cupones
export class RepositorioDeCuponesDrizzle implements RepositorioDeCupones {
  constructor(private readonly db: Db) {}

  async buscar(codigo: string) {
    const [f] = await this.db.select().from(cupones).where(eq(cupones.codigo, codigo));
    return f
      ? Cupon.crear({ codigo: f.codigo, descuento: Dinero.centavos(f.descuentoCentavos), minimo: Dinero.centavos(f.minimoCentavos), valeHasta: f.valeHasta })
      : null;
  }

  async usosDe(codigo: string, clienteId: string) {
    const [fila] = await this.db.select({ n: count() }).from(usosDeCupon)
      .where(and(eq(usosDeCupon.codigo, codigo), eq(usosDeCupon.clienteId, clienteId)));
    return fila?.n ?? 0;
  }

  async registrarUso(codigo: string, clienteId: string, pedidoId: string) {
    const filas = await this.db.insert(usosDeCupon).values({ codigo, clienteId, pedidoId })
      .onConflictDoNothing().returning({ codigo: usosDeCupon.codigo });
    if (filas.length === 0) throw new CuponRechazado('ya_usado');   // otro pedido del mismo cliente llegó antes
  }
}
// #endregion repositorio-de-cupones
