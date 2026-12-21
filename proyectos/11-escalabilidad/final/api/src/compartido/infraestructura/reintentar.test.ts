import { setTimeout as esperar } from 'node:timers/promises';
import { expect, it, vi } from 'vitest';
import { conInterruptor, reintentar } from './reintentar';

const log = { info: vi.fn(), error: vi.fn() };

it('un tropiezo se supera con otro intento, y al agotarlos se informa el último error', async () => {
  const hacer = vi.fn().mockRejectedValueOnce(new Error('uno')).mockResolvedValueOnce('ok');
  expect(await reintentar(hacer, { baseMs: 1 })).toBe('ok');
  await expect(reintentar(async () => { throw new Error('siempre'); }, { intentos: 3, baseMs: 1 })).rejects.toThrow('siempre');
});

it('no espera a quien no contesta', async () => {
  const nunca = (senal: AbortSignal) => new Promise((_, mal) => senal.addEventListener('abort', () => mal(senal.reason)));
  await expect(reintentar(nunca, { intentos: 2, limiteMs: 20, baseMs: 1 })).rejects.toThrow(/timeout/i);
});

// #region prueba-interruptor
it('después de varios fallos deja de llamar; pasado el descanso prueba, y si contesta, sigue', async () => {
  const pasarela = vi.fn(async () => { throw new Error('caída'); }), cobrar = conInterruptor('pasarela', pasarela as () => Promise<string>, log, { minimoDeLlamadas: 3, descansoMs: 30 });
  for (let i = 0; i < 10; i++) await cobrar().catch(() => {});
  expect(pasarela).toHaveBeenCalledTimes(3);
  pasarela.mockResolvedValue('cobrado' as never);
  await esperar(50);
  expect([await cobrar(), await cobrar()]).toEqual(['cobrado', 'cobrado']);
});
// #endregion prueba-interruptor
