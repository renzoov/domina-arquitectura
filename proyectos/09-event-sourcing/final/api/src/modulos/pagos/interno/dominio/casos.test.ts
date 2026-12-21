import { readdirSync, readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { z } from 'zod';
import { EventoDePago } from './eventos';
import { Pago } from './pago';

const ahora = new Date('2026-12-14T18:00Z');
/** Un caso real, exportado con `pnpm --filter @pedidos/api exportar-flujo`. */
const caso = (archivo: string) => (JSON.parse(readFileSync(new URL(`./casos/${archivo}`, import.meta.url), 'utf8')) as { ocurrioEn: string }[])
  .map((e) => EventoDePago.parse({ ...e, ocurrioEn: new Date(e.ocurrioEn) }));

// #region caso-real
it('un reembolso fallido libera el monto que tenía reservado', () => {
  const pago = Pago.desde('00000000-0000-4000-8000-000000000031', caso('reembolso-fallido.json'));
  expect(pago.saldoCentavos).toBe(3_000);
  expect(() => pago.solicitarReembolso(1_000, 'otro medio', 'soporte', ahora)).not.toThrow();
});
// #endregion caso-real

it('todos los casos guardados se pueden leer con el código de hoy', () => {
  for (const f of readdirSync(new URL('./casos/', import.meta.url))) expect(z.array(EventoDePago).safeParse(caso(f)).success, f).toBe(true);
});
