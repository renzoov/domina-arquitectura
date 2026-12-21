import type { Dinero } from '../../dominio/dinero';
import type { MotivoDeRechazo } from '../../dominio/errores';

// #region cobrador
// La conversación «cobrar», en el idioma de la aplicación.
export interface Cobrador {
  /** Si no se llega a saber si se cobró, lanza PasarelaNoDisponible. */
  cobrar(pedidoId: string, monto: Dinero): Promise<ResultadoDelCobro>;
}

export type ResultadoDelCobro =
  | { aprobado: true; referencia: string }
  | { aprobado: false; motivo: MotivoDeRechazo };
// #endregion cobrador
