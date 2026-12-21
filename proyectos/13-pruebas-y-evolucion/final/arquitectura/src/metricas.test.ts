import { expect, it } from 'vitest';
import { alReves, flechas, medir } from './metricas';

it('cuenta módulos, no archivos', () => {
  const m = (source: string, ...a: string[]) => ({ source: `api/src/modulos/${source}`, dependencies: a.map((r) => ({ resolved: `api/src/modulos/${r}` })) });
  expect(flechas({ modules: [m('pedidos/a.ts', 'menu/index.ts', 'pedidos/b.ts'), m('pedidos/b.ts', 'menu/index.ts')] })).toEqual([['pedidos', 'menu']]);
});
it('el ejemplo de la lección: lo usa 1 y usa 4', () => {
  const enlaces: [string, string][] = [['panel', 'pedidos'], ['pedidos', 'menu'], ['pedidos', 'pagos'], ['pedidos', 'precios'], ['pedidos', 'mapas']];
  expect(medir(enlaces).find((m) => m.modulo === 'pedidos')).toEqual({ modulo: 'pedidos', ca: 1, ce: 4, i: 0.8 });
});
it('encuentra la flecha al revés', () => {
  // menu lo usan tres, y depende de promos, que depende de dos
  const enlaces: [string, string][] = [['a', 'menu'], ['b', 'menu'], ['c', 'menu'], ['menu', 'promos'], ['promos', 'x'], ['promos', 'y']];
  expect(alReves(enlaces)).toEqual([['menu', 'promos']]);
});
