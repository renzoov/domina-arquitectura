// Quién lo creó (docs/decisiones.md): personas, obras y fuentes, en un solo archivo.
// De aquí salen la línea de tiempo de la portada, los autores de cada tema y la franja bajo el
// título de las lecciones.
//
// Reglas: cada atribución se verifica con una fuente al escribir la lección; si las fuentes discrepan
// en una fecha, se dice en la nota; si no hay un creador claro, la franja lo dice (sinAutor).

export interface Atribucion {
  /** Año (o rango, como «1968–1972») */
  anio: string;
  /** «Formulada por», «Idea de», «Popularizada por»… */
  verbo: string;
  /** Personas, ya unidas para mostrar («Mark Richards y Neal Ford») */
  quien: string;
  /** Nota corta con la obra, en HTML simple */
  nota: string;
  /** Fuente que respalda la atribución */
  fuente: { titulo: string; url: string };
  /** El concepto no tiene un creador claro: la franja lo dice en lugar de nombrar a alguien */
  sinAutor?: boolean;
}

/** Atribuciones por clave; las lecciones la indican en su campo `autoria`. */
export const ATRIBUCIONES: Record<string, Atribucion> = {};
