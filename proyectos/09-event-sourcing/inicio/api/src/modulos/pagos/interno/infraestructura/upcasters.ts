import type { EventoDePago } from '../dominio/eventos';
import type { Metadatos } from './esquema';

type Datos = Record<string, unknown>;
/** Cada paso lleva los datos a la versión siguiente. No se tocan nunca: para una versión nueva, se agrega un paso al final. */
const PASOS: Partial<Record<EventoDePago['tipo'], ((d: Datos) => Datos)[]>> = {
  // Falta PagoCapturado. La versión 1 no tenía `moneda` y la 2 no tenía `comisionCentavos`. Un paso para cada una.
};
export const versionActual = (tipo: string) => 1 + (PASOS[tipo as EventoDePago['tipo']]?.length ?? 0);

export const subir = (tipo: string, datos: Datos, { v = 1 }: Metadatos): Datos =>
  (PASOS[tipo as EventoDePago['tipo']] ?? []).slice(v - 1).reduce((d, paso) => paso(d), datos);
