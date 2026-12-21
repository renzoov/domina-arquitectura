import { TransicionInvalida } from './errores';
import type { EventoDePago, MotivoDeRechazo } from './eventos';
import { porEscribir } from '../../../../compartido/dominio/por-escribir';

export type EstadoDelPago = 'nuevo' | 'iniciado' | 'autorizado' | 'rechazado' | 'capturado' | 'reembolsado_en_parte' | 'reembolsado';

/** Un pago, reconstruido desde su historia. Las decisiones devuelven eventos; `aplicar` es la única que cambia el estado. */
export class Pago {
  private _estado: EstadoDelPago = 'nuevo';
  private montoCentavos = 0;
  private intento = 0;
  private cobrado = 0;
  private reembolsado = 0;
  private reembolsoEnCurso = 0;
  private constructor(readonly id: string) {}

  get estado() { return this._estado; }
  /** Lo cobrado que todavía no se devolvió. */
  get saldoCentavos() { return this.cobrado - this.reembolsado; }
  static desde(pagoId: string, eventos: readonly EventoDePago[]): Pago {
    const p = new Pago(pagoId);
    for (const e of eventos) p.aplicar(e);
    return p;
  }

  /** Sin reglas y sin efectos: lo que está en la historia ya ocurrió, y aquí no se discute. */
  private aplicar(_e: EventoDePago): void {
    // Un caso por cada tipo. Un reembolso completado puede ser parcial, y uno fallido vuelve a dejar libre el monto.
    porEscribir('Pago.aplicar');
  }
  iniciar(d: { pedidoId: string; montoCentavos: number }, ahora: Date): EventoDePago[] {
    if (this._estado !== 'nuevo' && this._estado !== 'rechazado') return [];              // ya hay un cobro en marcha: no se abre otro
    return [{ tipo: 'PagoIniciado', datos: { pagoId: this.id, ...d, intento: this.intento + 1 }, ocurrioEn: ahora }];
  }

  autorizar(intento: number, referenciaPasarela: string, ahora: Date): EventoDePago[] {
    if (intento !== this.intento || this.yaSeAutorizo()) return [];                       // aviso viejo o repetido: no pasó nada nuevo
    this.exigir('iniciado', 'autorizar');
    return [{ tipo: 'PagoAutorizado', datos: { pagoId: this.id, referenciaPasarela }, ocurrioEn: ahora }];
  }

  rechazar(intento: number, motivo: MotivoDeRechazo, ahora: Date): EventoDePago[] {
    if (intento !== this.intento || this._estado === 'rechazado') return [];
    this.exigir('iniciado', 'rechazar');
    return [{ tipo: 'PagoRechazado', datos: { pagoId: this.id, motivo }, ocurrioEn: ahora }];
  }

  capturar(ahora: Date): EventoDePago[] {
    if (this.cobrado > 0) return [];
    this.exigir('autorizado', 'capturar');
    return [{ tipo: 'PagoCapturado', datos: { pagoId: this.id, montoCentavos: this.montoCentavos, moneda: 'USD', comisionCentavos: null }, ocurrioEn: ahora }];
  }
  solicitarReembolso(_montoCentavos: number, _motivo: string, _solicitadoPor: string, _ahora: Date): EventoDePago[] {
    // Tres reglas: que haya algo cobrado, que no haya otro en curso y que no pase del saldo. Sus errores ya están en `errores.ts`.
    return porEscribir('Pago.solicitarReembolso');
  }

  /** El pedido se canceló: se devuelve lo que quede. Si no se cobró nada, o ya se devolvió, no hay nada que hacer. */
  devolverTodo(_motivo: string, _ahora: Date): EventoDePago[] {
    return porEscribir('Pago.devolverTodo');
  }

  terminarReembolso(r: { referencia: string } | { motivo: string }, ahora: Date): EventoDePago[] {
    if (!this.reembolsoEnCurso) return [];
    const datos = { pagoId: this.id, montoCentavos: this.reembolsoEnCurso };
    return ['referencia' in r
      ? { tipo: 'ReembolsoCompletado', datos: { ...datos, referenciaPasarela: r.referencia }, ocurrioEn: ahora }
      : { tipo: 'ReembolsoFallido', datos: { ...datos, motivo: r.motivo }, ocurrioEn: ahora }];
  }

  private yaSeAutorizo() { return this._estado === 'autorizado' || this.cobrado > 0; }
  private exigir(estado: EstadoDelPago, accion: string) { if (this._estado !== estado) throw new TransicionInvalida(this._estado, accion); }
}
