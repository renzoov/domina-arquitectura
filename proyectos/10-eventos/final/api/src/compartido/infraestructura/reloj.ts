export interface Reloj { ahora(): Date }
export const relojDelSistema: Reloj = { ahora: () => new Date() };

const DIAS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/** Qué día y qué minuto es en una zona horaria, esté donde esté el servidor. */
export function enLaZona(fecha: Date, zona: string) {
  const partes = new Intl.DateTimeFormat('en', { timeZone: zona, weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(fecha);
  const valor = (tipo: string) => partes.find((p) => p.type === tipo)!.value;
  return { dia: DIAS.indexOf(valor('weekday')), minutos: Number(valor('hour')) * 60 + Number(valor('minute')) };
}
