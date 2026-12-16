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
    /** Preguntas del cuadro «Ponte a prueba» (obligatorio, al menos 3); una alternativa lleva `bien: true` */
    preguntas: z
      .array(
        z.object({
          pregunta: z.string(),
          opciones: z.array(z.object({ texto: z.string(), bien: z.boolean().optional() })).min(2),
          explica: z.string(),
        }).refine((p) => p.opciones.filter((o) => o.bien).length === 1, { message: 'Cada pregunta necesita exactamente una alternativa con bien: true' }),
      )
      .min(3),
  }),
});

export const collections = { lecciones };
