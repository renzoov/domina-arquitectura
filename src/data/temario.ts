// Temario de la web. Las secciones y lecciones salen de src/data/temario.json, que genera
// herramientas/temario.mjs a partir de docs/temario.md (la fuente de verdad). Aquí se añade lo que
// solo necesita la web: el nombre corto de cada tema, su barrio en el mapa y si ya está publicado.

import datos from './temario.json';

export interface Leccion { slug: string; titulo: string }
export interface Seccion { n: number; slug: string; titulo: string; lecciones: Leccion[] }
export interface Tema {
  slug: string;
  /** Número en la escalera (null en el ramal de frontend) */
  n: number | null;
  /** Número para mostrar: 01…13, o F en el ramal */
  num: string;
  titulo: string;
  /** Nombre corto para el menú y el mapa */
  corto: string;
  /** Versión del sistema de pedidos en la que se construye */
  version: string;
  /** Barrio del mapa de la portada (índice en BARRIOS) */
  barrio: number;
  /** Publicado: con lecciones escritas. Los demás se ven como «próximamente». */
  disponible: boolean;
  secciones: Seccion[];
  lecciones: number;
}

/** Barrios del mapa de la portada: cada uno con su color de la paleta. */
export const BARRIOS = [
  { nombre: 'Capas y fronteras', color: 'var(--naranja)' },
  { nombre: 'Dominio', color: 'var(--azul)' },
  { nombre: 'Eventos', color: 'var(--lima)' },
  { nombre: 'Escala', color: 'var(--rosa)' },
  { nombre: 'Cierre', color: 'var(--amarillo)' },
];

const EXTRA: Record<string, { corto: string; barrio: number; disponible?: boolean; version?: string }> = {
  'n-capas': { corto: 'N-capas', barrio: 0, disponible: true },
  clean: { corto: 'Clean', barrio: 0, disponible: true },
  hexagonal: { corto: 'Hexagonal', barrio: 0, disponible: true },
  onion: { corto: 'Onion', barrio: 0, disponible: true },
  'vertical-slice': { corto: 'Vertical Slice', barrio: 0, disponible: true },
  ddd: { corto: 'DDD', barrio: 1, disponible: true },
  'monolito-modular': { corto: 'Monolito modular', barrio: 1, disponible: true },
  cqrs: { corto: 'CQRS', barrio: 2, disponible: true },
  'event-sourcing': { corto: 'Event Sourcing', barrio: 2, disponible: true },
  eventos: { corto: 'Eventos', barrio: 2, disponible: true },
  escalabilidad: { corto: 'Escalabilidad', barrio: 3, disponible: true },
  microservicios: { corto: 'Microservicios', barrio: 3, disponible: true },
  'pruebas-y-evolucion': { corto: 'Pruebas', barrio: 4, disponible: true },
  frontend: { corto: 'Frontend', barrio: 4, version: 'opcional', disponible: true },
};

export const TEMAS: Tema[] = datos.temas.map((t) => {
  const e = EXTRA[t.slug];
  return {
    ...t,
    num: t.n == null ? 'F' : String(t.n).padStart(2, '0'),
    corto: e.corto,
    barrio: e.barrio,
    disponible: e.disponible ?? false,
    version: e.version ?? t.version,
    lecciones: t.secciones.reduce((a, s) => a + s.lecciones.length, 0),
  };
});

export const TOTALES = { temas: TEMAS.filter((t) => t.n != null).length, secciones: datos.secciones, lecciones: datos.lecciones };

export const temaPorSlug = (slug: string) => TEMAS.find((t) => t.slug === slug);

/** Título con *cursiva* y `código` del markdown, en HTML (para el menú, el temario y la página) */
export const tituloHtml = (t: string) =>
  t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*([^*]+)\*/g, '<em>$1</em>');
/** Título en texto plano (para <title>, buscadores y atributos) */
export const tituloPlano = (t: string) => t.replace(/[`*]/g, '');
