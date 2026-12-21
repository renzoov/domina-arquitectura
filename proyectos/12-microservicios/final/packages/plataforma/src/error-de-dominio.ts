/** Base de los errores del negocio: un código estable, que el borde traduce a HTTP sin mirar el texto. */
export abstract class ErrorDeDominio extends Error {
  abstract readonly codigo: string;
  constructor(mensaje: string) {
    super(mensaje);
    this.name = new.target.name;
  }
}
/** Lo que no existe, o no es de quien pregunta. */
export abstract class NoEncontrado extends ErrorDeDominio {}
/** Lo que ahora no se puede, por el estado en que está. */
export abstract class NoPermitidoAhora extends ErrorDeDominio {}
/** Hace falta otro servicio, y no contesta. No es un error de quien pregunta: más tarde puede funcionar. */
export abstract class NoDisponible extends ErrorDeDominio {}

/** Otro cambió lo mismo entre que lo leímos y lo guardamos. */
export class ConflictoDeConcurrencia extends NoPermitidoAhora {
  readonly codigo = 'cambio_mientras_tanto';
  constructor(que: string, id: string) { super(`${que} ${id} cambió mientras tanto. Vuelve a intentarlo`); }
}
