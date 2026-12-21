// @ts-check
import { defineConfig } from 'astro/config';
import { satteri } from '@astrojs/markdown-satteri';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import expressiveCode, { ExpressiveCodeTheme } from 'astro-expressive-code';
import { temaCodigo } from './src/lib/tema-codigo.mjs';
import { buscador } from './src/lib/buscador.mjs';
import { enlacesGlosario } from './src/lib/enlaces-glosario.ts';
import { lenguajeArbol, coloresArbol } from './src/lib/lenguaje-arbol.mjs';

// https://astro.build/config
export default defineConfig({
  site: 'https://domina-arquitectura.pages.dev',
  // La primera aparición de cada término del glosario se enlaza sola
  markdown: { processor: satteri({ mdastPlugins: [enlacesGlosario] }) },
  integrations: [
    // Expressive Code va antes de MDX para resaltar también los bloques de las lecciones
    expressiveCode({
      themes: [new ExpressiveCodeTheme({ ...temaCodigo, tokenColors: [...temaCodigo.tokenColors, ...coloresArbol] })],
      shiki: { langs: [lenguajeArbol] },
      useDarkModeMediaQuery: false,
      styleOverrides: {
        borderRadius: '10px',
        borderColor: 'rgba(255, 255, 255, .12)',
        codeFontFamily: "'Victor Mono', ui-monospace, monospace",
        codeFontSize: '.86rem',
        codeLineHeight: '1.6',
        uiFontFamily: "'Atkinson Hyperlegible', system-ui, sans-serif",
        frames: { shadowColor: 'transparent', editorActiveTabIndicatorTopColor: '#ff4d2e', frameBoxShadowCssValue: 'none' },
      },
      defaultProps: { wrap: false },
    }),
    mdx(),
    // El mapa del sitio para los buscadores. Mi progreso depende de cada navegador: no tiene nada que indexar
    sitemap({ filter: (pagina) => !pagina.endsWith('/progreso/') }),
    buscador(),
  ],
});
