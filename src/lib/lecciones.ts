// Une las lecciones escritas (src/content/lecciones) con el temario: cada archivo
// <tema>/<seccion>/<leccion>.mdx debe corresponder a una lección del temario.

import { getCollection, type CollectionEntry } from 'astro:content';
import { TEMAS, type Tema, type Seccion, type Leccion } from '../data/temario';

export interface Ubicacion {
  tema: Tema;
  seccion: Seccion;
  leccion: Leccion;
  /** Posición de la lección dentro de su sección, desde 1 */
  n: number;
}

export const rutaLeccion = (t: string, s: string, l: string) => `/${t}/${s}/${l}`;

/** Lecciones escritas, con su lugar en el temario. Falla la compilación si alguna no está en el temario. */
export async function leccionesEscritas(): Promise<(Ubicacion & { entrada: CollectionEntry<'lecciones'> })[]> {
  const entradas = await getCollection('lecciones');
  return entradas.map((entrada) => {
    const [t, s, l] = entrada.id.split('/');
    const tema = TEMAS.find((x) => x.slug === t);
    const seccion = tema?.secciones.find((x) => x.slug === s);
    const i = seccion?.lecciones.findIndex((x) => x.slug === l) ?? -1;
    if (!tema || !seccion || i < 0) {
      throw new Error(`La lección «${entrada.id}» no está en el temario. Revisa la carpeta y el nombre del archivo contra src/data/temario.json.`);
    }
    return { tema, seccion, leccion: seccion.lecciones[i], n: i + 1, entrada };
  });
}

/** Conjunto de rutas de las lecciones escritas, para saber cuáles enlazar */
export async function rutasEscritas(): Promise<Set<string>> {
  const ls = await leccionesEscritas();
  return new Set(ls.map((x) => rutaLeccion(x.tema.slug, x.seccion.slug, x.leccion.slug)));
}

/** Lección anterior y siguiente dentro del tema, siguiendo el orden del temario */
export function vecinas(tema: Tema, seccion: Seccion, leccion: Leccion) {
  const todas = tema.secciones.flatMap((s) => s.lecciones.map((l) => ({ s, l })));
  const i = todas.findIndex((x) => x.s === seccion && x.l === leccion);
  const aRuta = (x?: { s: Seccion; l: Leccion }) => x && { ...x, ruta: rutaLeccion(tema.slug, x.s.slug, x.l.slug) };
  return { anterior: aRuta(todas[i - 1]), siguiente: aRuta(todas[i + 1]) };
}
