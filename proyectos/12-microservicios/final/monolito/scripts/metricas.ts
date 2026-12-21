// pnpm metricas · cuántos módulos dependen de cada uno (Ca), de cuántos depende (Ce) y su inestabilidad.
import { cruise, type ICruiseResult } from 'dependency-cruiser';
import { MODULOS } from '../src/migraciones';

// #region metricas
const { output } = await cruise(['src'], { doNotFollow: { path: 'node_modules' }, tsPreCompilationDeps: true }, undefined, {});
const moduloDe = (ruta: string) => ruta.match(/^src\/modulos\/([^/]+)/)?.[1];
const entran = new Map<string, Set<string>>(), salen = new Map<string, Set<string>>();
for (const m of (output as ICruiseResult).modules) for (const d of m.dependencies) {
  const a = moduloDe(m.source), b = moduloDe(d.resolved);
  if (!a || !b || a === b) continue;
  salen.set(a, (salen.get(a) ?? new Set()).add(b));
  entran.set(b, (entran.get(b) ?? new Set()).add(a));
}
// #endregion metricas
console.log('módulo          Ca  Ce  I');
for (const m of MODULOS) {
  const ca = entran.get(m)?.size ?? 0, ce = salen.get(m)?.size ?? 0;
  console.log(m.padEnd(16) + String(ca).padEnd(4) + String(ce).padEnd(4) + (ca + ce ? (ce / (ca + ce)).toFixed(2) : 'sola con eventos'));
}
