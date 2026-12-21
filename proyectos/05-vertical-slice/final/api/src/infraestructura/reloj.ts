export interface Reloj {
  ahora(): Date;
  /** Minutos desde medianoche, donde están los restaurantes. */
  minutosDelDia(): number;
  readonly zona: string;
}

/** La hora de verdad, en la zona de los restaurantes (no en la del servidor, que suele estar en UTC). */
export function relojDelSistema(zona: string, ahora = () => new Date()): Reloj {
  const formato = new Intl.DateTimeFormat('es', { timeZone: zona, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
  return {
    zona,
    ahora,
    minutosDelDia() {
      const partes = formato.formatToParts(ahora());
      const valor = (tipo: string) => Number(partes.find((p) => p.type === tipo)?.value ?? 0);
      return valor('hour') * 60 + valor('minute');
    },
  };
}
