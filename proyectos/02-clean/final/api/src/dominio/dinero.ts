import type { Cantidad } from './cantidad';
import { ErrorDeNegocio } from './error-de-negocio';

// #region dinero
export class Dinero {
  private constructor(readonly centavos: number) {}

  static centavos(valor: number): Dinero {
    if (!Number.isInteger(valor) || valor < 0) throw new MontoInvalido(valor);
    return new Dinero(valor);
  }
  static cero() { return new Dinero(0); }

  sumar(otro: Dinero) { return new Dinero(this.centavos + otro.centavos); }
  por(cantidad: Cantidad) { return new Dinero(this.centavos * cantidad.valor); }
  esMenorQue(otro: Dinero) { return this.centavos < otro.centavos; }
  igualA(otro: Dinero) { return this.centavos === otro.centavos; }
}
// #endregion dinero

export class MontoInvalido extends ErrorDeNegocio {
  readonly codigo = 'monto_invalido';
  constructor(valor: number) { super(`${valor} no es un monto válido: tiene que ser un número entero de centavos, sin signo`); }
}
