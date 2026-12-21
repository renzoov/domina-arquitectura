// #region dinero
/** Value object: dos montos iguales son el mismo monto. En centavos enteros, y no cambia nunca: cada operación devuelve otro. */
export class Dinero {
  private constructor(readonly centavos: number, readonly moneda: 'USD' = 'USD') {
    if (!Number.isInteger(centavos) || centavos < 0) throw new DineroInvalido(centavos);
    Object.freeze(this);                   // ni siquiera con un cast se puede cambiar
  }
  static centavos(n: number) { return new Dinero(n); }
  static dolares(n: number) { return new Dinero(Math.round(n * 100)); }
  static cero() { return new Dinero(0); }

  mas(o: Dinero) { return new Dinero(this.centavos + o.centavos); }
  menos(o: Dinero) { return new Dinero(this.centavos - o.centavos); }
  por(factor: number) { return new Dinero(Math.round(this.centavos * factor)); }
  esMenorQue(o: Dinero) { return this.centavos < o.centavos; }
  esCero() { return this.centavos === 0; }
  esIgualA(o: Dinero) { return this.centavos === o.centavos && this.moneda === o.moneda; }
  toString() { return `US$ ${(this.centavos / 100).toFixed(2)}`; }
}

export class DineroInvalido extends Error {
  constructor(centavos: number) { super(`Un monto son centavos enteros y no negativos: ${centavos}`); }
}
// #endregion dinero
