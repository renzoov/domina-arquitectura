import { expect, it } from 'vitest';
import { cambianJuntos, dondeDuele, leerHistorial } from './historial';

const texto = `@a1 precios\n\napi/src/modulos/precios/viejo.ts\napi/src/modulos/cocina/rutas.ts\n@b2 otro\n\napi/src/modulos/precios/viejo.ts\napi/src/modulos/cocina/rutas.ts\nREADME.md\n@c3\n\napi/src/modulos/precios/viejo.ts\napi/src/modulos/precios/index.ts\n`;
const commits = leerHistorial(texto);

it('lee el historial, y solo cuenta código', () => expect(commits.map((c) => c.length)).toEqual([2, 2, 2]));
it('avisa de lo que cambia junto en módulos distintos', () => {
  expect(cambianJuntos(commits, 2)).toEqual([{ a: 'api/src/modulos/cocina/rutas.ts', b: 'api/src/modulos/precios/viejo.ts', juntos: 2, porcentaje: 100 }]);
});
it('lo que nadie toca no aparece primero, por feo que sea', () => {
  const r = dondeDuele([['precios.ts'], ['precios.ts'], ['precios.ts'], ['exportador.ts']], (f) => ({ lineas: f === 'exportador.ts' ? 200 : 100, conPrueba: false }));
  expect(r.map((x) => x.archivo)).toEqual(['precios.ts', 'exportador.ts']);
});
it('un archivo que ya no existe no cobra nada', () => expect(dondeDuele(commits, () => null)).toEqual([]));
