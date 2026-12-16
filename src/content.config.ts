import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Una lección por archivo, en src/content/lecciones/<tema>/<seccion>/<leccion>.mdx.
// El título no va aquí: sale del temario (src/data/temario.json), que es la única fuente.
// La página comprueba que tema, sección y lección existan en el temario.
const lecciones = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/lecciones' }),
  schema: z.object({
    /** Minutos de lectura aproximados */
    minutos: z.number(),
    /** Una frase para buscadores y para la tarjeta de la lección */
    resumen: z.string(),
    /** Clave en src/data/autores.ts de la franja «Quién lo creó», si el concepto tiene autor */
    autoria: z.string().optional(),
  }),
});

export const collections = { lecciones };
