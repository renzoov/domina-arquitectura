import type { Violacion } from './raiz';

export interface Excepcion { regla: string; archivo: string; motivo: string; aprobo: string; vence: string }
/** Separa lo que detiene el cambio de lo que no. La línea base es una foto de lo que ya estaba mal. */
export function juzgar(todas: Violacion[], lineaBase: Violacion[], excepciones: Excepcion[], hoy: string) {
  // Falta: hoy todo cuenta como nuevo. Lo que ya estaba en la foto no detiene a nadie (misma regla, mismo origen y mismo destino); una excepción
  // vale hasta su fecha, y para su archivo y su regla; y lo que alguien arregló tiene que salir de la foto.
  void [lineaBase, excepciones, hoy];
  return {
    nuevas: todas,
    yaArregladas: [] as Violacion[],
    vencidas: [] as Excepcion[],
    avisos: todas.filter((v) => v.rule.severity === 'warn'),
  };
}
export type Juicio = ReturnType<typeof juzgar>;
export const seDetiene = (j: Juicio) => j.nuevas.length + j.yaArregladas.length + j.vencidas.length > 0;
/** «Violación de la regla 14» no ayuda a nadie. Esto dice qué pasó, por qué importa y qué hacer. */
export const explicar = (v: Violacion, porQue = '') => `✗ ${v.from}\n    importa ${v.to}\n    ${v.rule.name}: ${porQue}`;
