import { conReintento } from '../../../../compartido/infraestructura/pipeline';
import { PagoNoEncontrado } from '../dominio/errores';
import type { EventoDePago } from '../dominio/eventos';
import { Pago } from '../dominio/pago';
import type { AlmacenDeEventos } from './almacen-de-eventos';

export const flujoDe = (pagoId: string) => `pago-${pagoId}`;

// #region repositorio
/** Lee la historia, reconstruye el pago, deja decidir y agrega lo que se decidió. Si otro escribió mientras tanto, empieza de nuevo:
 *  por eso `decidir` no puede tener efectos. */
export const repositorioDePagos = (almacen: AlmacenDeEventos) => ({
  ejecutar: (pagoId: string, decidir: (p: Pago) => EventoDePago[], { puedeSerNuevo = false } = {}): Promise<void> => conReintento(async () => {
    const historia = await almacen.leer(flujoDe(pagoId));
    if (historia.length === 0 && !puedeSerNuevo) throw new PagoNoEncontrado();
    await almacen.agregar(flujoDe(pagoId), decidir(Pago.desde(pagoId, historia)), historia.at(-1)?.version ?? 0);
  }),
});
export type RepositorioDePagos = ReturnType<typeof repositorioDePagos>;
// #endregion repositorio
