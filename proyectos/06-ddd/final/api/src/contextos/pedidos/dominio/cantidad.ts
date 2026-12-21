import { CantidadInvalida } from './errores';

// #region cantidad
export class Cantidad {
  private constructor(readonly valor: number) { Object.freeze(this); }
  static de(n: number) {
    if (!Number.isInteger(n) || n < 1 || n > 20) throw new CantidadInvalida();
    return new Cantidad(n);
  }
}
// #endregion cantidad
