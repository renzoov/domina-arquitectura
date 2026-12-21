import { expect, it } from 'vitest';
import { enLaZona } from './reloj';

it('a las 06:30 del martes en UTC, en Lima es la 01:30 del martes; en Los Ángeles, lunes', () => {
  const t = new Date('2026-12-15T06:30Z');
  expect(enLaZona(t, 'America/Lima')).toEqual({ dia: 2, minutos: 90 });
  expect(enLaZona(t, 'America/Los_Angeles')).toEqual({ dia: 1, minutos: 22 * 60 + 30 });
});
