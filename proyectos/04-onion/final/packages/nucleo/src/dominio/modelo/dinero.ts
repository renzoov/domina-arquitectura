import { ErrorDeNegocio } from '../error-de-negocio';

// #region dinero
export class Dinero {
  private constructor(readonly centavos: number) {}

  static centavos(valor: number): Dinero {
    if (!Number.isInteger(valor) || valor < 0) throw new MontoInvalido(valor);
    return new Dinero(valor);
  }
  static cero() { return new Dinero(0); }
  static mayor(a: Dinero, b: Dinero) { return a.esMayorQue(b) ? a : b; }

  sumar(otro: Dinero) { return new Dinero(this.centavos + otro.centavos); }
  restar(otro: Dinero) { return Dinero.centavos(this.centavos - otro.centavos); }   // nunca queda negativo: lanza MontoInvalido
  /** El único lugar donde se redondea: al centavo más cercano. Sirve para 2 platos y para 3,37 km. */
  por(veces: number) { return Dinero.centavos(Math.round(this.centavos * veces)); }

  esMenorQue(otro: Dinero) { return this.centavos < otro.centavos; }
  esMayorQue(otro: Dinero) { return this.centavos > otro.centavos; }
  igualA(otro: Dinero) { return this.centavos === otro.centavos; }
}
// #endregion dinero

export class MontoInvalido extends ErrorDeNegocio {
  readonly codigo = 'monto_invalido';
  constructor(valor: number) { super(`${valor} no es un monto válido: tiene que ser un número entero de centavos, sin signo`); }
}
