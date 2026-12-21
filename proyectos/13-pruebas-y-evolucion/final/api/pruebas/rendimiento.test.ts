import { expect, it } from 'vitest';
import { escenario, prepararSistema } from './probar';

// #region rendimiento
/** Corta y gruesa: no mide el almuerzo, avisa si un cambio volvió lento lo que era rápido. En producción lo vigila una alerta. */
it('crear un pedido tarda menos de 300 ms en 95 de cada 100 casos', async () => {
  const e = await escenario(prepararSistema());
  await e.realizar();                                       // la primera abre conexiones: no cuenta
  const tiempos: number[] = [];
  for (let vuelta = 0; vuelta < 20; vuelta++) {
    await Promise.all(Array.from({ length: 5 }, async () => {
      const t0 = performance.now();
      expect((await e.realizar()).status).toBe(201);
      tiempos.push(performance.now() - t0);
    }));
  }
  const p95 = tiempos.sort((a, b) => a - b)[94]!;
  expect(p95).toBeLessThan(300);
});
// #endregion rendimiento
