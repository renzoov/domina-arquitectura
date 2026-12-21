import { porEscribir } from '../../../compartido/dominio/por-escribir';

/** dia: 0 es domingo. Minutos desde las 00:00. Si cierra antes de abrir, cierra al día siguiente. */
export interface Franja { dia: number; abre: number; cierra: number }
/** Un instante, ya en la hora del restaurante. */
export interface MomentoLocal { dia: number; minutos: number }

export class Horario {
  private constructor(private readonly franjas: readonly Franja[]) {}
  static de(franjas: Franja[]) { return new Horario(Object.freeze([...franjas])); }

  /** Una franja puede cruzar la medianoche: el lunes de 19:00 a 02:00 sigue abierto el martes a la 01:30. */
  abiertoA(_momento: MomentoLocal): boolean {
    void this.franjas;
    return porEscribir('Horario.abiertoA');
  }
}
