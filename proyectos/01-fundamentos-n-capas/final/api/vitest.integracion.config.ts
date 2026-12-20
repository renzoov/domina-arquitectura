import { defineConfig } from 'vitest/config';

// Pruebas de integración: la API completa contra un PostgreSQL de verdad.
// Necesitan la base levantada (docker compose up -d) o DATABASE_URL apuntando a otra.
export default defineConfig({
  test: { include: ['pruebas/integracion/**/*.test.ts'], globalSetup: './pruebas/integracion/preparar-base.ts', fileParallelism: false, testTimeout: 15_000 },
});
