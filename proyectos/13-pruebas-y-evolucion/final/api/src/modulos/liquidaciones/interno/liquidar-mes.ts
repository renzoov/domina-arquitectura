import type { BaseDeDatos } from '../../../compartido/infraestructura/db';
import { liquidar, type Comision, type Liquidacion } from './dominio/comisiones';
import type { Libro } from './libro';
import { libroEnLaBase } from './libro-en-la-base';

const SIN_ACUERDO: Comision = { tipo: 'porcentaje', porcentaje: 15 };

// #region liquidar-mes
/** La costura es el último parámetro. Quien ya llamaba a esta función no tuvo que cambiar nada. */
export async function liquidarMes(db: BaseDeDatos, p: { restauranteId: string; mes: string }, libro: Libro = libroEnLaBase(db)): Promise<Liquidacion> {
  const desde = new Date(`${p.mes}-01T00:00Z`);        // el mes se corta en UTC, no en Lima: siempre fue así (docs/deuda.md)
  const hasta = new Date(Date.UTC(desde.getUTCFullYear(), desde.getUTCMonth() + 1));
  const [ventas, comision] = await Promise.all([libro.ventas(p.restauranteId, desde, hasta), libro.comision(p.restauranteId)]);
  return liquidar(ventas, comision ?? SIN_ACUERDO);
}
// #endregion liquidar-mes
