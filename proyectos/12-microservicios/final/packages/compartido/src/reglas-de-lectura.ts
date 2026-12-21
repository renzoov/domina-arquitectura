import type { Dinero } from './dinero';

/** La app la usa para avisar antes de tiempo; el servidor, para decidir. */
export const llegaAlMinimo = (subtotal: Dinero, minimo: Dinero) => !subtotal.esMenorQue(minimo);
