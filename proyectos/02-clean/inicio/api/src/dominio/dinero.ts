import type { Cantidad } from './cantidad';
import { ErrorDeNegocio } from './error-de-negocio';
import { porEscribir } from './por-escribir';

// Lección «Value objects». La creación ya está, porque la usan los adaptadores para leer el menú.
export class Dinero {
  private constructor(readonly centavos: number) {}

  static centavos(valor: number): Dinero {
    if (!Number.isInteger(valor) || valor < 0) throw new MontoInvalido(valor);
    return new Dinero(valor);
  }
  static cero() { return new Dinero(0); }

  /** Cada operación devuelve un Dinero NUEVO: nunca cambia el que ya existe. */
  sumar(otro: Dinero): Dinero { return porEscribir('Dinero.sumar'); }
  por(cantidad: Cantidad): Dinero { return porEscribir('Dinero.por'); }
  esMenorQue(otro: Dinero): boolean { return porEscribir('Dinero.esMenorQue'); }
  igualA(otro: Dinero): boolean { return porEscribir('Dinero.igualA'); }
}

export class MontoInvalido extends ErrorDeNegocio {
  readonly codigo = 'monto_invalido';
  constructor(valor: number) { super(`${valor} no es un monto válido: tiene que ser un número entero de centavos, sin signo`); }
}
