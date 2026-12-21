import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { ESLint } from 'eslint';
import { afterAll, describe, expect, it } from 'vitest';
import { leer, RAIZ, recorrer, REGLAS } from './raiz';

// #region prueba-reglas
/** Una regla con un error de escritura se queda en verde para siempre. Aquí cada una tiene su import prohibido. */
const M = 'api/src/modulos';
const INTENTOS: Record<string, [archivo: string, importa: string]> = {
  'solo-api-publica': [`${M}/pedidos/interno/x.ts`, `${M}/pagos/interno/esquema.ts`],
  'dominio-puro-migrado': [`${M}/pedidos/interno/dominio/x.ts`, 'node:fs'],
  'dominio-puro-pendiente': [`${M}/cocina/interno/x.ts`, 'drizzle-orm'],
  'la-aplicacion-usa-la-api-publica': ['api/src/x.ts', `${M}/menu/interno/esquema.ts`],
  'quien-puede-llamar-a-quien': [`${M}/pedidos/interno/x.ts`, `${M}/cocina/index.ts`],
  'los-demas-no-llaman': [`${M}/cocina/interno/x.ts`, `${M}/pedidos/index.ts`],
  'compartido-sin-negocio': ['api/src/compartido/x.ts', `${M}/menu/index.ts`],
  'el-viejo-solo-por-la-fachada': [`${M}/precios/interno/x.ts`, `${M}/precios/interno/viejo.ts`],
  'app-solo-tipos-de-la-api': ['app-cliente/src/x.ts', 'api/src/aplicacion.ts'],
  'panel-solo-api-publica': ['panel-restaurante/src/modulos/menu/x.ts', 'panel-restaurante/src/modulos/cocina/index.ts'],
  'sin-ciclos': [`${M}/menu/interno/x.ts`, `${M}/menu/interno/y.ts`],
  'sin-huerfanos': [`${M}/menu/interno/x.ts`, ''],
};
// #endregion prueba-reglas

const carpeta = mkdtempSync(join(RAIZ, 'arquitectura/intentos-'));      // dentro del proyecto, para que encuentre node_modules
afterAll(() => rmSync(carpeta, { recursive: true, force: true }));

const escribir = (raiz: string, archivo: string, texto: string) => { mkdirSync(dirname(join(raiz, archivo)), { recursive: true }); writeFileSync(join(raiz, archivo), texto); };
const relativa = (de: string, a: string) => '../'.repeat(de.split('/').length - 1) + a.replace(/\.ts$/, '');

// #region prueba-reglas-2
describe('cada regla falla cuando debe', () => {
  it('ninguna se quedó sin su intento', () => expect(Object.keys(INTENTOS).sort()).toEqual(REGLAS.map((r) => r.name).sort()));

  it.concurrent.each(Object.entries(INTENTOS))('%s', async (regla, [archivo, importa]) => {
    const raiz = join(carpeta, regla);
    escribir(raiz, archivo, `import '${importa.includes('/src/') ? relativa(archivo, importa) : importa || './x'}';`.repeat(importa ? 1 : 0));
    if (importa.includes('/src/')) escribir(raiz, importa, regla === 'sin-ciclos' ? "import './x';" : 'export {};');
    cpSync(join(RAIZ, 'tsconfig.base.json'), join(raiz, 'tsconfig.base.json'));
    expect(recorrer([archivo.split('/')[0]!], raiz).summary.violations.map((v) => v.rule.name)).toContain(regla);
  });
});
// #endregion prueba-reglas-2

// #region prueba-eslint
describe('las capas, en el editor', () => {
  const eslint = new ESLint({ cwd: RAIZ });
  const mensajes = async (archivo: string, codigo: string) => (await eslint.lintText(codigo, { filePath: join(RAIZ, archivo) }))[0]!.messages.map((m) => m.message);

  it('el dominio no importa la infraestructura', async () =>
    expect(await mensajes(`${M}/pedidos/interno/dominio/pedido.ts`, "import '../infraestructura/esquema';")).toEqual(['ADR-0007 · dominio no puede importar infraestructura']));
  it('tampoco una capa de otro módulo', async () =>
    expect(await mensajes(`${M}/pedidos/interno/funcionalidades/consultas.ts`, "import '../../../liquidaciones/interno/dominio/comisiones';")).toHaveLength(1));
  it('una funcionalidad sí usa su dominio', async () =>
    expect(await mensajes(`${M}/pedidos/interno/funcionalidades/consultas.ts`, "import '../dominio/errores';")).toEqual([]));
});
// #endregion prueba-eslint

it('la línea base no crece: son las dos del exportador de 2023', () => {
  const conocidas = JSON.parse(leer('.dependency-cruiser-known-violations.json')) as { from: string }[];
  expect(conocidas.length).toBeLessThanOrEqual(2);
});
