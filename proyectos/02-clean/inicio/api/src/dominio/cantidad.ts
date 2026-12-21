import { ErrorDeNegocio } from './error-de-negocio';
import { porEscribir } from './por-escribir';

// Lección «Value objects».
export class Cantidad {
  private constructor(readonly valor: number) {}

  /** Un entero de 1 a 50. Si no, CantidadInvalida. */
  static de(valor: number): Cantidad {
    return porEscribir('Cantidad.de');
  }
}

export class CantidadInvalida extends ErrorDeNegocio {
  readonly codigo = 'cantidad_invalida';
  constructor(valor: number) { super(`${valor} no es una cantidad válida: va de 1 a 50`); }
}
