// pnpm arq:metricas · qué tan difícil es mover cada módulo, y si alguno estable depende de uno que cambia.
import { esPrincipal, recorrer, type Grafo } from './raiz';
export interface Medida { modulo: string; ca: number; ce: number; i: number }
const moduloDe = (ruta: string) => /^api\/src\/modulos\/([^/]+)\//.exec(ruta)?.[1];

export function flechas(g: Pick<Grafo, 'modules'>): [de: string, a: string][] {
  const vistas = new Set<string>();
  for (const m of g.modules) for (const d of m.dependencies) {
    const de = moduloDe(m.source), a = moduloDe(d.resolved);
    if (de && a && de !== a) vistas.add(`${de}>${a}`);
  }
  return [...vistas].sort().map((f) => f.split('>') as [string, string]);
}

/** Ca: cuántos dependen de mí. Ce: de cuántos dependo yo. I: 0 es estable, 1 se puede cambiar sin avisar a nadie. */
export function medir(enlaces: [string, string][]): Medida[] {
  // Falta: cuántos módulos dependen de cada uno, de cuántos depende, y ce / (ca + ce)
  return [...new Set(enlaces.flat())].sort().map((modulo) => ({ modulo, ca: 0, ce: 0, i: 0 }));
}

/** Lo que preocupa: algo estable que depende de algo que cambia más que él. */
export function alReves(_enlaces: [string, string][]): [string, string][] {
  return [];      // Falta
}

if (esPrincipal(import.meta.url)) {
  const enlaces = flechas(recorrer());
  console.log('módulo          Ca  Ce  I');
  for (const m of medir(enlaces)) console.log(m.modulo.padEnd(16) + String(m.ca).padEnd(4) + String(m.ce).padEnd(4) + m.i.toFixed(2));
  console.log('Los que no aparecen no llaman a nadie, y nadie los llama: se hablan con eventos.');
  for (const [de, a] of alReves(enlaces)) { console.error(`✗ ${de} es más estable que ${a}, y depende de él`); process.exitCode = 1; }
}
