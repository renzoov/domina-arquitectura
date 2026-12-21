import { NoSePuedeReembolsar, ReembolsoEnCurso, ReembolsoExcedeLoCobrado, TransicionInvalida } from './errores';
import type { EventoDePago, MotivoDeRechazo } from './eventos';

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

  // #region aplicar
  static desde(pagoId: string, eventos: readonly EventoDePago[]): Pago {
    const p = new Pago(pagoId);
    for (const e of eventos) p.aplicar(e);
    return p;
  }

  /** Sin reglas y sin efectos: lo que está en la historia ya ocurrió, y aquí no se discute. */
  private aplicar({ tipo, datos }: EventoDePago): void {
    switch (tipo) {
      case 'PagoIniciado': this._estado = 'iniciado'; this.montoCentavos = datos.montoCentavos; this.intento = datos.intento; break;
      case 'PagoAutorizado': this._estado = 'autorizado'; break;
      case 'PagoRechazado': this._estado = 'rechazado'; break;
      case 'PagoCapturado': this._estado = 'capturado'; this.cobrado = datos.montoCentavos; break;
      case 'ReembolsoSolicitado': this.reembolsoEnCurso = datos.montoCentavos; break;
      case 'ReembolsoCompletado':
        this.reembolsado += datos.montoCentavos;
        this.reembolsoEnCurso = 0;
        this._estado = this.reembolsado === this.cobrado ? 'reembolsado' : 'reembolsado_en_parte';
        break;
      case 'ReembolsoFallido': this.reembolsoEnCurso = 0; break;           // el monto queda libre: se puede volver a intentar
    }
  }
  // #endregion aplicar

  // #region cobrar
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
  // #endregion cobrar

  // #region reembolsar
  solicitarReembolso(montoCentavos: number, motivo: string, solicitadoPor: string, ahora: Date): EventoDePago[] {
    if (this.saldoCentavos === 0) throw new NoSePuedeReembolsar();
    if (this.reembolsoEnCurso) throw new ReembolsoEnCurso();
    if (montoCentavos > this.saldoCentavos) throw new ReembolsoExcedeLoCobrado(this.saldoCentavos);
    return [{ tipo: 'ReembolsoSolicitado', datos: { pagoId: this.id, montoCentavos, motivo, solicitadoPor }, ocurrioEn: ahora }];
  }

  /** El pedido se canceló: se devuelve lo que quede. Si no se cobró nada, o ya se devolvió, no hay nada que hacer. */
  devolverTodo(motivo: string, ahora: Date): EventoDePago[] {
    return this.saldoCentavos === 0 ? [] : this.solicitarReembolso(this.saldoCentavos, motivo, 'el sistema', ahora);
  }

  terminarReembolso(r: { referencia: string } | { motivo: string }, ahora: Date): EventoDePago[] {
    if (!this.reembolsoEnCurso) return [];
    const datos = { pagoId: this.id, montoCentavos: this.reembolsoEnCurso };
    return ['referencia' in r
      ? { tipo: 'ReembolsoCompletado', datos: { ...datos, referenciaPasarela: r.referencia }, ocurrioEn: ahora }
      : { tipo: 'ReembolsoFallido', datos: { ...datos, motivo: r.motivo }, ocurrioEn: ahora }];
  }
  // #endregion reembolsar

  private yaSeAutorizo() { return this._estado === 'autorizado' || this.cobrado > 0; }
  private exigir(estado: EstadoDelPago, accion: string) { if (this._estado !== estado) throw new TransicionInvalida(this._estado, accion); }
}
