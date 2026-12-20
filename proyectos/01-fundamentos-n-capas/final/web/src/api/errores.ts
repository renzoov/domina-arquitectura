/** La API rechazó la operación por una regla. El mensaje ya viene listo para el cliente. */
export class ErrorDeNegocio extends Error {}

export class NoEncontrado extends Error {
  constructor() { super('No encontramos lo que buscas.'); }
}

export class ErrorDeRed extends Error {
  constructor() { super('No hay conexión con la plataforma. Inténtalo de nuevo.'); }
}
