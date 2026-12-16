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

/** Un momento clave de la línea de tiempo de la portada («Nadie la inventó sola»). */
export interface Hito {
  anio: string;
  /** Obra o idea */
  obra: string;
  quien: string;
  /** Una frase sobre qué aportó */
  texto: string;
  /** Slug del tema al que lleva */
  tema: string;
  fuente: { titulo: string; url: string };
}

/**
 * Hitos de la portada, en orden. Son los momentos clave; cada tema presenta a todos sus autores.
 * Fuentes revisadas el 2026-12-15.
 */
export const HITOS: Hito[] = [
  { anio: '1968', obra: 'How Do Committees Invent?', quien: 'Melvin Conway', texto: 'Los sistemas copian la forma en que se comunican los equipos que los hacen.', tema: 'microservicios', fuente: { titulo: 'Datamation, abril de 1968', url: 'https://www.melconway.com/Home/Committees_Paper.html' } },
  { anio: '1972', obra: 'Dividir en módulos', quien: 'David Parnas', texto: 'Separar el sistema según lo que puede cambiar, no según los pasos del proceso.', tema: 'n-capas', fuente: { titulo: 'Communications of the ACM, 1972', url: 'https://dl.acm.org/doi/10.1145/361598.361623' } },
  { anio: '2003', obra: 'Domain-Driven Design', quien: 'Eric Evans', texto: 'El modelo del negocio y su lenguaje en el centro del diseño.', tema: 'ddd', fuente: { titulo: 'Domain Language', url: 'https://www.domainlanguage.com/ddd/' } },
  { anio: '2005', obra: 'Puertos y adaptadores', quien: 'Alistair Cockburn', texto: 'La aplicación en el centro; la web y la base de datos, enchufadas por fuera.', tema: 'hexagonal', fuente: { titulo: 'Hexagonal Architecture', url: 'https://alistair.cockburn.us/hexagonal-architecture/' } },
  { anio: '2008', obra: 'Onion Architecture', quien: 'Jeffrey Palermo', texto: 'Capas en anillos, con el dominio en el medio.', tema: 'onion', fuente: { titulo: 'The Onion Architecture, parte 1', url: 'https://jeffreypalermo.com/2008/07/the-onion-architecture-part-1/' } },
  { anio: '2012', obra: 'The Clean Architecture', quien: 'Robert C. Martin', texto: 'Junta Hexagonal y Onion bajo una sola regla: las dependencias apuntan hacia adentro.', tema: 'clean', fuente: { titulo: 'The Clean Code Blog', url: 'https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html' } },
  { anio: '2014', obra: 'Microservices', quien: 'James Lewis y Martin Fowler', texto: 'Ponen nombre y rasgos a los sistemas hechos de servicios pequeños.', tema: 'microservicios', fuente: { titulo: 'martinfowler.com', url: 'https://martinfowler.com/articles/microservices.html' } },
  { anio: '2018', obra: 'Vertical Slice Architecture', quien: 'Jimmy Bogard', texto: 'Organizar el código por funcionalidad en lugar de por capas técnicas.', tema: 'vertical-slice', fuente: { titulo: 'jimmybogard.com', url: 'https://www.jimmybogard.com/vertical-slice-architecture/' } },
];
