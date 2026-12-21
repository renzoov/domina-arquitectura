import type { Reloj } from '@pedidos/nucleo';

/** La hora de verdad, en la zona de los restaurantes (no en la del servidor, que suele estar en UTC). */
export class RelojDelSistema implements Reloj {
  private readonly formato: Intl.DateTimeFormat;
  constructor(zona: string) {
    this.formato = new Intl.DateTimeFormat('es', { timeZone: zona, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
  }
  ahora(): Date { return new Date(); }
  minutosDelDia(): number {
    const partes = this.formato.formatToParts(this.ahora());
    const valor = (tipo: string) => Number(partes.find((p) => p.type === tipo)?.value ?? 0);
    return valor('hour') * 60 + valor('minute');
  }
}
