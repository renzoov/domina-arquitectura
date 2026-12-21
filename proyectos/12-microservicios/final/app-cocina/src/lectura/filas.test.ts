import { expect, it } from 'vitest';
import { aLaVista, juntar, type FilaDeCocina } from './filas';

const fila = (comandaId: string, estado: FilaDeCocina['estado'], minuto: number) => ({ comandaId, estado, recibidaEn: `2026-12-14T18:${minuto}:00.000Z` }) as FilaDeCocina;

it('lo que llegó en vivo gana a la lista, que se pidió antes', () => {
  const filas = juntar([fila('c1', 'pendiente', 10), fila('c2', 'aceptada', 11)], new Map([['c1', fila('c1', 'lista', 10)]]));
  expect(filas.get('c1')?.estado).toBe('lista');
  expect(filas.size).toBe(2);
});

it('muestra la más antigua primero y quita las retiradas', () => {
  const filas = juntar([fila('c3', 'pendiente', 30), fila('c1', 'pendiente', 10), fila('c2', 'retirada', 20)], new Map());
  expect(aLaVista(filas).map((f) => f.comandaId)).toEqual(['c1', 'c3']);
});
