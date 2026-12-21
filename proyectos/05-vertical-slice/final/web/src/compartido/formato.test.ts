import { expect, it } from 'vitest';
import { aHora, formatearDolares } from './formato';

it('muestra dólares con dos decimales', () => expect(formatearDolares(4590)).toBe('US$ 45.90'));
it('muestra la hora con dos dígitos', () => expect(aHora(12 * 60 + 5)).toBe('12:05'));
