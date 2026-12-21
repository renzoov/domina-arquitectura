// Los errores que entiende la app. El adaptador de la API traduce los códigos del servidor a estas clases.
export class ErrorDeLaApp extends Error {
  constructor(mensaje: string) { super(mensaje); this.name = new.target.name; }
}
export class RestauranteCerrado extends ErrorDeLaApp {}
export class NoLlegaAlMinimo extends ErrorDeLaApp {}
export class CuponRechazado extends ErrorDeLaApp {}
export class NoSePuedeCancelar extends ErrorDeLaApp {}
export class OtroRestaurante extends ErrorDeLaApp {
  constructor() { super('El carrito ya tiene platos de otro restaurante'); }
}
export class CantidadInvalida extends ErrorDeLaApp {
  constructor(valor: number) { super(`${valor} no es una cantidad válida`); }
}
/** Cualquier otro problema del servidor o de la red, con un mensaje para mostrar. */
export class ErrorDelServidor extends ErrorDeLaApp {}
