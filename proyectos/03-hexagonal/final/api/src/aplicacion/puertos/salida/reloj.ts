// #region reloj
/** La hora también viene de afuera. Se pide como la necesita el negocio: minutos desde medianoche, donde están los restaurantes. */
export interface Reloj {
  minutosDelDia(): number;
}
// #endregion reloj
