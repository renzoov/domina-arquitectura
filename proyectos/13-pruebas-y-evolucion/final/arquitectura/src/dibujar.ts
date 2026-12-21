// pnpm arq:dibujo · docs/modulos.md, desde el código. Con --comprobar, falla si el dibujo quedó viejo.
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { flechas } from './metricas';
import { esPrincipal, leer, RAIZ, recorrer } from './raiz';

// #region dibujar
/** Un dibujo por módulos, que cabe en una pantalla. GitHub y la mayoría de los editores lo muestran. */
export const dibujar = (enlaces: [string, string][], modulos: string[]) => [
  '# Los módulos, según el código', '', 'Se genera con `pnpm arq:dibujo`. No lo edites a mano.', '',
  '```mermaid', 'flowchart LR',
  ...modulos.map((m) => `  ${m}`),
  ...enlaces.map(([de, a]) => `  ${de} --> ${a}`),
  '```', '', 'Una flecha es una llamada directa. Los módulos sueltos se enteran por eventos, y eso aquí no se ve.', '',
].join('\n');
// #endregion dibujar

export function dibujoActual(): string {
  const grafo = recorrer();
  const modulos = [...new Set(grafo.modules.flatMap((m) => /^api\/src\/modulos\/([^/]+)\//.exec(m.source)?.[1] ?? []))].sort();
  return dibujar(flechas(grafo), modulos);
}

if (esPrincipal(import.meta.url)) {
  if (process.argv.includes('--comprobar')) {
    if (leer('docs/modulos.md') !== dibujoActual()) { console.error('✗ docs/modulos.md quedó viejo: ejecuta «pnpm arq:dibujo» y mira qué cambió'); process.exitCode = 1; }
  } else { writeFileSync(join(RAIZ, 'docs/modulos.md'), dibujoActual()); console.log('✔ docs/modulos.md'); }
}
