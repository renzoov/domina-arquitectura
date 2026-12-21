// #region reloj
export interface Reloj {
  /** El instante actual: para la vigencia de los cupones. */
  ahora(): Date;
  /** Minutos desde medianoche, donde están los restaurantes: para saber si están abiertos. */
  minutosDelDia(): number;
}
// #endregion reloj
