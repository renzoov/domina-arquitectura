// #region puerto
export type MotivoDeRechazo = 'fondos_insuficientes' | 'tarjeta_rechazada' | 'tarjeta_vencida' | 'desconocido';
export type Confirmacion = { intentoId: string; aprobado: true } | { intentoId: string; aprobado: false; motivo: MotivoDeRechazo };

/** Lo que Pagos necesita de una pasarela, con las palabras de Pagos. */
export interface Pasarela {
  /** Pide el cobro. La respuesta de si salió bien llega después, por el webhook. */
  iniciarCobro(c: { intentoId: string; montoCentavos: number }): Promise<{ referencia: string }>;
  reembolsar(r: { referencia: string; montoCentavos: number }): Promise<void>;
  /** Lee un mensaje del webhook. Devuelve null si la firma no es buena o si no se entiende. */
  leerConfirmacion(cuerpo: string, firma: string | undefined): Confirmacion | null;
}
// #endregion puerto
