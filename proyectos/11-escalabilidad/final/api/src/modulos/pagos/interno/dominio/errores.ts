import { Dinero } from '@pedidos/compartido';
import { ErrorDeDominio, NoEncontrado, NoPermitidoAhora } from '../../../../compartido/dominio/error-de-dominio';

export class PagoNoEncontrado extends NoEncontrado {
  readonly codigo = 'pago_no_encontrado';
  constructor() { super('No encontramos ese pago'); }
}
export class TransicionInvalida extends NoPermitidoAhora {
  readonly codigo = 'pago_en_otro_estado';
  constructor(desde: string, accion: string) { super(`Un pago ${desde.replaceAll('_', ' ')} no se puede ${accion}`); }
}
export class NoSePuedeReembolsar extends NoPermitidoAhora {
  readonly codigo = 'no_se_puede_reembolsar';
  constructor() { super('Este pago no tiene dinero cobrado para devolver'); }
}
export class ReembolsoEnCurso extends NoPermitidoAhora {
  readonly codigo = 'reembolso_en_curso';
  constructor() { super('Ya hay un reembolso en curso. Espera a que termine'); }
}
export class ReembolsoExcedeLoCobrado extends ErrorDeDominio {
  readonly codigo = 'reembolso_excede_lo_cobrado';
  constructor(quedanCentavos: number) { super(`Solo quedan ${Dinero.centavos(quedanCentavos)} por devolver`); }
}
