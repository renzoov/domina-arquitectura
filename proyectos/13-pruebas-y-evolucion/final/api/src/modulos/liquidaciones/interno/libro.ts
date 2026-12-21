import type { Comision, Venta } from './dominio/comisiones';

// #region libro
/** Lo que hace falta leer para liquidar. En las pruebas son dos arreglos; en producción, dos tablas. */
export interface Libro {
  ventas(restauranteId: string, desde: Date, hasta: Date): Promise<Venta[]>;
  comision(restauranteId: string): Promise<Comision | null>;
}
// #endregion libro
