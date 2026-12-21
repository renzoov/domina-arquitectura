import { NoEncontrado, NoPermitidoAhora } from '../../../../compartido/dominio/error-de-dominio';
import { RaizDeAgregado } from '../../../../compartido/dominio/raiz-de-agregado';
import { porEscribir } from '../../../../compartido/dominio/por-escribir';

export type EstadoDeLaComanda = 'pendiente' | 'aceptada' | 'en_preparacion' | 'lista' | 'descartada';
export interface EventoDeCocina { tipo: 'ComandaAceptada' | 'PreparacionIniciada' | 'ComandaLista' | 'ComandaDescartada'; ocurrioEn: Date }

const COMO_SE_DICE: Record<EstadoDeLaComanda, string> = {
  pendiente: 'todavía está sin aceptar', aceptada: 'ya está aceptada', en_preparacion: 'ya se está preparando', lista: 'ya está lista', descartada: 'se canceló',
};
export class ComandaNoEncontrada extends NoEncontrado {
  readonly codigo = 'comanda_no_encontrada';
  constructor() { super('No encontramos esa comanda'); }
}
export class TransicionInvalida extends NoPermitidoAhora {
  readonly codigo = 'comanda_en_otro_paso';
  constructor(estado: EstadoDeLaComanda) { super(`No se puede: la comanda ${COMO_SE_DICE[estado]}`); }
}
export class Comanda extends RaizDeAgregado<EventoDeCocina> {
  constructor(readonly id: string, readonly restauranteId: string, private _estado: EstadoDeLaComanda, readonly version: number) { super(); }
  get estado() { return this._estado; }

  // De pendiente a aceptada, de aceptada a en preparación, de en preparación a lista. Cada paso registra su evento.
  aceptar(_ahora: Date): void { porEscribir('Comanda.aceptar'); }
  iniciar(_ahora: Date): void { porEscribir('Comanda.iniciar'); }
  /** Tocar dos veces no es un error. */
  marcarLista(_ahora: Date): void { porEscribir('Comanda.marcarLista'); }

  /** El pedido se canceló. Si ya se está cocinando, no hay vuelta atrás. */
  descartar(_ahora: Date): void { porEscribir('Comanda.descartar'); }

  private transicion(desde: EstadoDeLaComanda, hacia: EstadoDeLaComanda, evento: EventoDeCocina) {
    if (this._estado !== desde) throw new TransicionInvalida(this._estado);
    this._estado = hacia;
    this.registrar(evento);
  }
}
