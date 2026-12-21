// La única regla de Menú: un value object, con sus pruebas. El resto del módulo es un CRUD.
// #region horario
/** dia: 0 es domingo. Minutos desde las 00:00. Si cierra antes de abrir, cierra al día siguiente. */
export interface Franja { dia: number; abre: number; cierra: number }
/** Un instante, ya en la hora del restaurante. */
export interface MomentoLocal { dia: number; minutos: number }

export class Horario {
  private constructor(private readonly franjas: readonly Franja[]) {}
  static de(franjas: Franja[]) { return new Horario(Object.freeze([...franjas])); }

  abiertoA({ dia, minutos }: MomentoLocal): boolean {
    return this.franjas.some((f) =>
      f.abre < f.cierra
        ? f.dia === dia && minutos >= f.abre && minutos < f.cierra
        : (f.dia === dia && minutos >= f.abre) || (f.dia === (dia + 6) % 7 && minutos < f.cierra));   // la de ayer cruza la medianoche
  }
}
// #endregion horario
