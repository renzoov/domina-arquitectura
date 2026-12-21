import { setTimeout as esperar } from 'node:timers/promises';
import { expect, it, vi } from 'vitest';
import { MemoriaLocal } from '../../../compartido/infraestructura/memoria-local';
import { crearMetricas } from '../../../compartido/infraestructura/metricas';
import { cartaEnCache } from './carta-en-cache';

function preparar(memoria = new MemoriaLocal()) {
  let precio = 10;
  const consultar = vi.fn(async (id: string) => { await esperar(30); return id === 'r-7' ? { precio } : null; });
  const copia = () => cartaEnCache({ memoria, metricas: crearMetricas(), log: { info() {}, error() {} } }, consultar);
  return { consultar, copia, subir: () => { precio = 12; } };
}

// #region prueba-cache
it('la base trabaja una vez, aunque pregunten cien a la vez desde dos copias', async () => {
  const { consultar, copia } = preparar(), copias = [copia(), copia()];
  const cartas = await Promise.all(Array.from({ length: 100 }, (_, i) => copias[i % 2]!.leer('r-7')));
  expect(new Set(cartas.map((c) => c?.precio))).toEqual(new Set([10]));
  expect(consultar).toHaveBeenCalledTimes(1);
});

it('un cambio hecho en una copia se ve en la otra', async () => {
  const { copia, subir } = preparar(), [a, b] = [copia(), copia()];
  await b.leer('r-7');
  subir();
  await a.olvidar('r-7');
  expect(await b.leer('r-7')).toEqual({ precio: 12 });
});

it('lo que no existe también se recuerda', async () => {
  const { consultar, copia } = preparar(), una = copia();
  expect([await una.leer('nadie'), await una.leer('nadie')]).toEqual([null, null]);
  expect(consultar).toHaveBeenCalledTimes(1);
});

it('sin memoria compartida, la carta sale de la base', async () => {
  const caida = async () => { throw new Error('sin conexión'); };
  const { copia } = preparar(Object.assign(new MemoriaLocal(), { leer: caida, tomar: caida, guardar: caida, borrar: caida }));
  expect(await copia().leer('r-7')).toEqual({ precio: 10 });
});
// #endregion prueba-cache
