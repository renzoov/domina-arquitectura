// @ts-check
// Buscador con Pagefind: al terminar la compilación indexa las lecciones (lo marcado con data-pagefind-body)
// y deja el índice en dist/pagefind. En desarrollo no hay páginas compiladas que indexar, así que se sirve
// el índice de la última compilación.
import { existsSync, readFileSync } from 'node:fs';
import { join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

/** @returns {import('astro').AstroIntegration} */
export const buscador = () => {
  let dist = '';
  return {
    name: 'buscador',
    hooks: {
      'astro:config:done': ({ config }) => { dist = fileURLToPath(config.outDir); },
      'astro:server:setup': ({ server }) => {
        server.middlewares.use('/pagefind', (req, res, seguir) => {
          const carpeta = join(dist, 'pagefind');
          const archivo = normalize(join(carpeta, decodeURIComponent((req.url ?? '/').split('?')[0])));
          if (!archivo.startsWith(carpeta) || !/\.\w+$/.test(archivo) || !existsSync(archivo)) return seguir();
          res.setHeader('Content-Type', archivo.endsWith('.js') ? 'text/javascript' : archivo.endsWith('.json') ? 'application/json' : 'application/octet-stream');
          res.end(readFileSync(archivo));
        });
      },
      'astro:build:done': async ({ dir, logger }) => {
        const { createIndex, close } = await import('pagefind');
        const sitio = fileURLToPath(dir);
        const { index, errors } = await createIndex({ forceLanguage: 'es' });
        if (!index) throw new Error(`Pagefind: ${errors.join(', ')}`);
        const { page_count, errors: fallos } = await index.addDirectory({ path: sitio });
        if (fallos.length || !page_count) throw new Error(`Pagefind no indexó ninguna lección: ${fallos.join(', ')}`);
        await index.writeFiles({ outputPath: join(sitio, 'pagefind') });
        await close();
        logger.info(`Índice listo: ${page_count} páginas leídas`);
      },
    },
  };
};
