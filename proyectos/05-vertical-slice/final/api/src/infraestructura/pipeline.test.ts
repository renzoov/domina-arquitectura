import { expect, it, vi } from 'vitest';
import { z } from 'zod';
import type { Deps } from './deps';
import { comando, componer, consulta, enTransaccion, type Paso } from './pipeline';

/** Una base que solo sabe abrir transacciones, y anota cuándo confirma. */
function depsFalsas(orden: string[] = []) {
  const db = { transaction: async (f: (tx: unknown) => Promise<unknown>) => { orden.push('abre'); const r = await f('tx'); orden.push('confirma'); return r; } };
  return { db, log: { info: vi.fn(), warn: vi.fn() } } as unknown as Deps;
}

// #region prueba-pipeline
it('los pasos se ejecutan de afuera hacia adentro y vuelven en orden inverso', async () => {
  const orden: string[] = [];
  const marca = (n: string): Paso => async (p, d, sig) => { orden.push('>' + n); const r = await sig(p, d); orden.push('<' + n); return r; };
  await componer([marca('a'), marca('b')], async () => { orden.push('h'); })({}, depsFalsas());
  expect(orden).toEqual(['>a', '>b', 'h', '<b', '<a']);
});

it('lo que se deja para después corre cuando la transacción ya se confirmó', async () => {
  const orden: string[] = [];
  await componer([enTransaccion], async (_p, deps) => { deps.despues(async () => { orden.push('avisa'); }); orden.push('h'); })({}, depsFalsas(orden));
  expect(orden).toEqual(['abre', 'h', 'confirma', 'avisa']);
});
// #endregion prueba-pipeline

it('una petición mal formada no llega al handler ni abre una transacción', async () => {
  const orden: string[] = [], handler = vi.fn();
  await expect(comando('x', z.object({ id: z.uuid() }), handler)({ id: 'p-7' }, depsFalsas(orden))).rejects.toThrow(z.ZodError);
  expect(handler).not.toHaveBeenCalled();
  expect(orden).toEqual([]);
});

it('una consulta no abre transacción, y se registra si falla', async () => {
  const orden: string[] = [], deps = depsFalsas(orden);
  await expect(consulta('ver', z.object({}), async () => { throw new Error('caída'); })({}, deps)).rejects.toThrow('caída');
  expect(orden).toEqual([]);
  expect(deps.log.warn).toHaveBeenCalledWith(expect.objectContaining({ nombre: 'ver', error: 'Error: caída' }), 'falló');
});
