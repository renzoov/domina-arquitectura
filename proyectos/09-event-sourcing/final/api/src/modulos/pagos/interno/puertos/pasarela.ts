import type { MotivoDeRechazo } from '../dominio/eventos';

export type Confirmacion = { pagoId: string; intento: number } & ({ aprobado: true; referencia: string } | { aprobado: false; motivo: MotivoDeRechazo });

/** Lo que Pagos necesita de una pasarela. La `clave` identifica cada operación: si se pide dos veces, la pasarela la hace una. */
export interface Pasarela {
  iniciarCobro(c: { clave: string; pagoId: string; intento: number; montoCentavos: number }): Promise<void>;
  reembolsar(r: { clave: string; pagoId: string; montoCentavos: number }): Promise<{ referencia: string } | { motivo: string }>;
  /** Lee un mensaje del webhook. Devuelve null si la firma no es buena o si no se entiende. */
  leerConfirmacion(cuerpo: string, firma: string | undefined): Confirmacion | null;
}
