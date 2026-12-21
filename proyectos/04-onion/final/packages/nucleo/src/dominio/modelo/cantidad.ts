import { ErrorDeNegocio } from '../error-de-negocio';

// #region cantidad
export class Cantidad {
  private constructor(readonly valor: number) {}
  static de(valor: number): Cantidad {
    if (!Number.isInteger(valor) || valor < 1 || valor > 50) throw new CantidadInvalida(valor);
    return new Cantidad(valor);
  }
}
// #endregion cantidad

export class CantidadInvalida extends ErrorDeNegocio {
  readonly codigo = 'cantidad_invalida';
  constructor(valor: number) { super(`${valor} no es una cantidad válida: va de 1 a 50`); }
}
