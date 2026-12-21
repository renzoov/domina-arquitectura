import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const RAIZ = fileURLToPath(new URL('../../', import.meta.url));
export const CODIGO = ['api/src', 'app-cliente/src', 'panel-restaurante/src', 'packages'];
export const leer = (ruta: string) => readFileSync(join(RAIZ, ruta), 'utf8');
export const leerJson = <T>(ruta: string) => JSON.parse(leer(ruta)) as T;
export const esPrincipal = (url: string) => url === pathToFileURL(process.argv[1] ?? '').href;

export interface Regla { name: string; severity: string; comment?: string }
export const REGLAS = (createRequire(import.meta.url)(join(RAIZ, '.dependency-cruiser.cjs')) as { forbidden: Regla[] }).forbidden;

export interface Violacion { from: string; to: string; rule: { name: string; severity: string } }
export interface Grafo { modules: { source: string; dependencies: { resolved: string }[] }[]; summary: { violations: Violacion[] } }

/** Usa la misma herramienta y el mismo archivo de reglas que usarías a mano. */
export function recorrer(carpetas = CODIGO, desde = RAIZ): Grafo {
  const cli = join(RAIZ, 'node_modules/dependency-cruiser/bin/dependency-cruiser.mjs');
  const args = [cli, ...carpetas, '--config', join(RAIZ, '.dependency-cruiser.cjs'), '--output-type', 'json'];
  try { return JSON.parse(execFileSync(process.execPath, args, { cwd: desde, encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'pipe'] })) as Grafo; }
  catch (e) {                       // sale con error cuando hay violaciones, y el informe viene igual
    const salida = (e as { stdout?: string }).stdout;
    if (!salida) throw e;
    return JSON.parse(salida) as Grafo;
  }
}
