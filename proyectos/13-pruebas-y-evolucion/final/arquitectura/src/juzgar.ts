import type { Violacion } from './raiz';

export interface Excepcion { regla: string; archivo: string; motivo: string; aprobo: string; vence: string }

// #region juzgar
const clave = (v: Violacion) => `${v.rule.name} | ${v.from} → ${v.to}`;

/** Separa lo que detiene el cambio de lo que no. La línea base es una foto de lo que ya estaba mal. */
export function juzgar(todas: Violacion[], lineaBase: Violacion[], excepciones: Excepcion[], hoy: string) {
  const errores = todas.filter((v) => v.rule.severity === 'error'), conocidas = new Set(lineaBase.map(clave)), siguen = new Set(errores.map(clave));
  const vigentes = excepciones.filter((e) => e.vence >= hoy);
  const exceptuada = (v: Violacion) => vigentes.some((e) => e.regla === v.rule.name && e.archivo === v.from);
  return {
    nuevas: errores.filter((v) => !conocidas.has(clave(v)) && !exceptuada(v)),
    /** Alguien la arregló y sigue en la lista: hay que sacarla, para que no pueda volver. */
    yaArregladas: lineaBase.filter((v) => !siguen.has(clave(v))),
    vencidas: excepciones.filter((e) => e.vence < hoy),
    avisos: todas.filter((v) => v.rule.severity === 'warn'),
  };
}
export type Juicio = ReturnType<typeof juzgar>;
export const seDetiene = (j: Juicio) => j.nuevas.length + j.yaArregladas.length + j.vencidas.length > 0;
// #endregion juzgar

// #region explicar
/** «Violación de la regla 14» no ayuda a nadie. Esto dice qué pasó, por qué importa y qué hacer. */
export const explicar = (v: Violacion, porQue = '') => `✗ ${v.from}\n    importa ${v.to}\n    ${v.rule.name}: ${porQue}`;
// #endregion explicar
