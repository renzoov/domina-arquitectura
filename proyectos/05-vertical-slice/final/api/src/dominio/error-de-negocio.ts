// #region error-de-negocio
/** Base de los errores del negocio: cada uno tiene un código estable, que los adaptadores traducen
 *  (a un estado HTTP, a un mensaje en pantalla) sin mirar el texto. */
export abstract class ErrorDeNegocio extends Error {
  abstract readonly codigo: string;
  constructor(mensaje: string) {
    super(mensaje);
    this.name = new.target.name;
  }
}
// #endregion error-de-negocio
