// pnpm historial [archivo] · qué cambia junto, y dónde se cobra la deuda. Lee git, o un historial guardado.
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { esPrincipal, RAIZ } from './raiz';

// #region historial
/** De «git log --name-only --format=@%h»: una lista de archivos por cada commit. */
export const leerHistorial = (texto: string): string[][] =>
  texto.split(/^@.*$/m).map((c) => c.split('\n').map((l) => l.trim()).filter((l) => /\.tsx?$/.test(l) && !l.includes('.test.'))).filter((c) => c.length > 0);

const contar = (claves: string[]) => claves.reduce((m, k) => m.set(k, (m.get(k) ?? 0) + 1), new Map<string, number>());

/** Un acoplamiento que ningún import muestra: archivos de módulos distintos que casi siempre cambian en el mismo commit. */
export function cambianJuntos(commits: string[][], minimo = 3) {
  const veces = contar(commits.flat()), moduloDe = (f: string) => f.split('/').slice(0, 4).join('/');
  const pares = contar(commits.filter((c) => c.length <= 20).flatMap((c) =>        // un commit enorme es una mudanza, no una pista
    c.toSorted().flatMap((a, i, todos) => todos.slice(i + 1).filter((b) => moduloDe(a) !== moduloDe(b)).map((b) => `${a} + ${b}`))));
  return [...pares].filter(([, n]) => n >= minimo).map(([par, n]) => {
    const [a, b] = par.split(' + ') as [string, string];
    return { a, b, juntos: n, porcentaje: Math.round((100 * n) / Math.min(veces.get(a)!, veces.get(b)!)) };
  }).sort((x, y) => y.juntos - x.juntos);
}

/** La deuda que cobra: lo que cambia mucho, es largo y no tiene pruebas. Lo que nadie toca puede esperar. */
export function dondeDuele(commits: string[][], mirar: (archivo: string) => { lineas: number; conPrueba: boolean } | null) {
  return [...contar(commits.flat())].flatMap(([archivo, cambios]) => {
    const f = mirar(archivo);
    return f ? [{ archivo, cambios, ...f, interes: cambios * f.lineas * (f.conPrueba ? 1 : 3) }] : [];
  }).sort((a, b) => b.interes - a.interes);
}
// #endregion historial

function mirar(archivo: string) {
  const ruta = join(RAIZ, archivo);
  if (!existsSync(ruta)) return null;
  const carpeta = readdirSync(join(ruta, '..')), prueba = archivo.split('/').at(-1)!.replace(/\.tsx?$/, '.test.ts');
  return { lineas: readFileSync(ruta, 'utf8').split('\n').length, conPrueba: carpeta.includes(prueba) };
}

if (esPrincipal(import.meta.url)) {
  const archivo = process.argv[2];
  const texto = archivo ? readFileSync(join(RAIZ, archivo), 'utf8')
    : execFileSync('git', ['log', '--since=6 months', '--name-only', '--relative', '--format=@%h'], { cwd: RAIZ, encoding: 'utf8', maxBuffer: 1 << 28 });
  const commits = leerHistorial(texto);
  console.log(`${commits.length} cambios\n\nCambian juntos, y ningún import lo dice:`);
  for (const p of cambianJuntos(commits).slice(0, 10)) console.log(`  ${p.juntos} veces (${p.porcentaje} %)  ${p.a}  +  ${p.b}`);
  console.log('\nDonde se cobra la deuda:');
  for (const d of dondeDuele(commits, mirar).slice(0, 8)) console.log(`  ${String(d.cambios).padStart(3)} cambios · ${String(d.lineas).padStart(4)} líneas · ${d.conPrueba ? 'con prueba' : 'SIN prueba'}  ${d.archivo}`);
}
