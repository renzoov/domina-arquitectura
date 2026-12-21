import type { RepositorioDeCupones } from '@pedidos/nucleo';
import type { Cupon } from '@pedidos/nucleo/modelo';   // la entrada para repositorios
import type { Db } from './conexion';

// Lección «Infraestructura: repositorios y servicios externos». Las tablas cupones y usosDeCupon ya están en esquema.ts.
export class RepositorioDeCuponesDrizzle implements RepositorioDeCupones {
  constructor(private readonly db: Db) {}

  /** Reconstruye el cupón con Cupon.crear, para que pase por sus validaciones. null si no existe. */
  async buscar(codigo: string): Promise<Cupon | null> { throw new Error('Por escribir: buscar un cupón'); }

  /** Cuenta los usos con count(). Decidir si son demasiados no es cosa del repositorio. */
  async usosDe(codigo: string, clienteId: string): Promise<number> { throw new Error('Por escribir: contar los usos'); }

  /** Si la clave (código + cliente) ya existe, lanza CuponRechazado('ya_usado'). Mira onConflictDoNothing() y returning(). */
  async registrarUso(codigo: string, clienteId: string, pedidoId: string): Promise<void> { throw new Error('Por escribir: registrar el uso'); }
}
