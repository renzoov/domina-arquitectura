import { expect } from 'vitest';
import type { EventoDePago } from './eventos';
import { Pago } from './pago';

export const PAGO = '00000000-0000-4000-8000-0000000000a7';
export const ahora = new Date('2026-12-14T18:00Z');

/** Un evento, sin repetir el pago ni la hora en cada prueba. */
export const hecho = <T extends EventoDePago['tipo']>(tipo: T, datos: Omit<Extract<EventoDePago, { tipo: T }>['datos'], 'pagoId'>) =>
  ({ tipo, datos: { pagoId: PAGO, ...datos }, ocurrioEn: ahora }) as unknown as EventoDePago;

// #region escenario
/** Dado lo que ya pasó, cuando se pide algo, entonces pasa esto (o falla). */
export const dado = (...historia: EventoDePago[]) => ({
  cuando: (decidir: (p: Pago) => EventoDePago[]) => ({
    entonces: (...esperado: EventoDePago[]) => expect(decidir(Pago.desde(PAGO, historia))).toEqual(esperado),
    falla: (error: new (...a: never[]) => Error) => expect(() => decidir(Pago.desde(PAGO, historia))).toThrow(error),
  }),
});
// #endregion escenario
