import { defineConfig } from 'vitest/config';

// Pruebas de integración: los adaptadores de PostgreSQL y la API completa contra una base de verdad.
// Necesitan la base levantada (docker compose up -d) o DATABASE_URL apuntando a otra.
export default defineConfig({
  test: {
    include: ['src/adaptadores/postgres/**/*.test.ts', 'pruebas/integracion/**/*.test.ts'],
    globalSetup: './pruebas/integracion/preparar-base.ts',
    fileParallelism: false,
    testTimeout: 15_000,
  },
});
