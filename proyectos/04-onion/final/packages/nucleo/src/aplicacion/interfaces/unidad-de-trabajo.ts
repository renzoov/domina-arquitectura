import type { RepositorioDeCupones } from './repositorio-de-cupones';
import type { RepositorioDePedidos } from './repositorio-de-pedidos';

// #region unidad-de-trabajo
/** Lo que se haga adentro se guarda completo, o no se guarda nada. */
export interface UnidadDeTrabajo {
  ejecutar<T>(trabajo: (r: { pedidos: RepositorioDePedidos; cupones: RepositorioDeCupones }) => Promise<T>): Promise<T>;
}
// #endregion unidad-de-trabajo
