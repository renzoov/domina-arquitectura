// Los valores del núcleo de la app. Son los mismos conceptos que en la API, pero esta es su propia
// copia: la app no importa el dominio de la API, solo el contrato de @pedidos/compartido.
import { CantidadInvalida } from './errores';

export class Dinero {
  private constructor(readonly centavos: number) {}
  static centavos(valor: number) { return new Dinero(valor); }
  static cero() { return new Dinero(0); }
  sumar(otro: Dinero) { return new Dinero(this.centavos + otro.centavos); }
  por(cantidad: Cantidad) { return new Dinero(this.centavos * cantidad.valor); }
  restar(otro: Dinero) { return new Dinero(Math.max(0, this.centavos - otro.centavos)); }
  esMenorQue(otro: Dinero) { return this.centavos < otro.centavos; }
}

export class Cantidad {
  private constructor(readonly valor: number) {}
  static de(valor: number) {
    if (!Number.isInteger(valor) || valor < 1 || valor > 50) throw new CantidadInvalida(valor);
    return new Cantidad(valor);
  }
}
