import type { EventoDePago } from '../dominio/eventos';
import type { Metadatos } from './esquema';

type Datos = Record<string, unknown>;

// #region upcasters
/** Cada paso lleva los datos a la versión siguiente. No se tocan nunca: para una versión nueva, se agrega un paso al final. */
const PASOS: Partial<Record<EventoDePago['tipo'], ((d: Datos) => Datos)[]>> = {
  PagoCapturado: [
    (d) => ({ ...d, moneda: 'USD' }),               // 1 → 2 · hasta marzo de 2026 solo se cobraba en dólares
    (d) => ({ ...d, comisionCentavos: null }),      // 2 → 3 · hubo comisión, pero no se guardó: null, y no 0
  ],
};
export const versionActual = (tipo: string) => 1 + (PASOS[tipo as EventoDePago['tipo']]?.length ?? 0);

export const subir = (tipo: string, datos: Datos, { v = 1 }: Metadatos): Datos =>
  (PASOS[tipo as EventoDePago['tipo']] ?? []).slice(v - 1).reduce((d, paso) => paso(d), datos);
// #endregion upcasters
