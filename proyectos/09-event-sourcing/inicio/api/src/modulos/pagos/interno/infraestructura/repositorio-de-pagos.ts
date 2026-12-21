import type { EventoDePago } from '../dominio/eventos';
import type { Pago } from '../dominio/pago';
import type { AlmacenDeEventos } from './almacen-de-eventos';
import { porEscribir } from '../../../../compartido/dominio/por-escribir';

export const flujoDe = (pagoId: string) => `pago-${pagoId}`;
/** Lee la historia, reconstruye el pago, deja decidir y agrega lo que se decidió. Si otro escribió mientras tanto, empieza de nuevo:
 *  por eso `decidir` no puede tener efectos. */
export const repositorioDePagos = (almacen: AlmacenDeEventos) => ({
  ejecutar: (_pagoId: string, _decidir: (p: Pago) => EventoDePago[], _opciones: { puedeSerNuevo?: boolean } = {}): Promise<void> => {
    void almacen;
    // Con `conReintento`: leer la historia, `Pago.desde`, decidir y agregar con la versión del último evento leído.
    // Si no hay historia y no puede ser nuevo, `PagoNoEncontrado`.
    return porEscribir('repositorioDePagos.ejecutar');
  },
});
export type RepositorioDePagos = ReturnType<typeof repositorioDePagos>;
