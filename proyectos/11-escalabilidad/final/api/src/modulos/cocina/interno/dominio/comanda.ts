import { NoEncontrado, NoPermitidoAhora } from '../../../../compartido/dominio/error-de-dominio';
import { RaizDeAgregado } from '../../../../compartido/dominio/raiz-de-agregado';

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

// #region comanda
export class Comanda extends RaizDeAgregado<EventoDeCocina> {
  constructor(readonly id: string, readonly restauranteId: string, private _estado: EstadoDeLaComanda, readonly version: number) { super(); }
  get estado() { return this._estado; }

  aceptar(ahora: Date) { this.transicion('pendiente', 'aceptada', { tipo: 'ComandaAceptada', ocurrioEn: ahora }); }
  iniciar(ahora: Date) { this.transicion('aceptada', 'en_preparacion', { tipo: 'PreparacionIniciada', ocurrioEn: ahora }); }
  marcarLista(ahora: Date) {
    if (this._estado === 'lista') return;                    // tocó dos veces: ya estaba, no es un error
    this.transicion('en_preparacion', 'lista', { tipo: 'ComandaLista', ocurrioEn: ahora });
  }

  /** El pedido se cancela. Responde si se pudo: cuando ya se está cocinando, no hay vuelta atrás. Repetirlo no es un error. */
  descartar(ahora: Date): boolean {
    if (this._estado === 'pendiente' || this._estado === 'aceptada') this.transicion(this._estado, 'descartada', { tipo: 'ComandaDescartada', ocurrioEn: ahora });
    return this._estado === 'descartada';
  }

  private transicion(desde: EstadoDeLaComanda, hacia: EstadoDeLaComanda, evento: EventoDeCocina) {
    if (this._estado !== desde) throw new TransicionInvalida(this._estado);
    this._estado = hacia;
    this.registrar(evento);
  }
}
// #endregion comanda
