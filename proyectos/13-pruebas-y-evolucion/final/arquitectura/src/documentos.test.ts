import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { leer, RAIZ, REGLAS } from './raiz';

const adrs = readdirSync(join(RAIZ, 'docs/adr')).sort();
const existe = (numero: string) => adrs.some((a) => a.startsWith(numero));

// #region prueba-documentos
describe('las decisiones y lo que las vigila', () => {
  it.each(REGLAS.filter((r) => r.severity === 'error').map((r) => [r.name, r.comment ?? '']))('%s dice de qué decisión sale', (_nombre, comentario) => {
    expect(existe(/^ADR-(\d{4})/.exec(comentario)?.[1] ?? 'ninguno')).toBe(true);
  });
  it.each(adrs)('%s: si promete una regla, la regla existe; si fue sustituido, el otro también', (archivo) => {
    const texto = leer(`docs/adr/${archivo}`);
    for (const [, regla] of texto.matchAll(/^- Regla: `([^`]+)`/gm)) expect(REGLAS.map((r) => r.name)).toContain(regla);
    for (const [, otro] of texto.matchAll(/\]\((\d{4}-[^)]+\.md)\)/g)) expect(adrs).toContain(otro);
    expect(texto).toMatch(/^Estado: (Aceptado|Sustituido por \[)/m);
  });
  it('todo lo del catálogo se puede ejecutar', () => {
    const { scripts } = JSON.parse(leer('package.json')) as { scripts: Record<string, string> };
    const comandos = [...leer('docs/funciones-de-aptitud.md').matchAll(/`pnpm ([\w:]+)`/g)].map((m) => m[1]!);
    expect(comandos.length).toBeGreaterThan(5);
    for (const c of comandos) expect(scripts, c).toHaveProperty(c);
  });
  it('el README de la deuda habla de archivos que existen', () => {
    for (const [, ruta] of leer('docs/deuda.md').matchAll(/`(api\/[^`]+)`/g)) expect(existsSync(join(RAIZ, ruta!)), ruta).toBe(true);
  });
});
// #endregion prueba-documentos
