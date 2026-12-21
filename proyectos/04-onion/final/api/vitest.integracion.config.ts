import { defineConfig } from 'vitest/config';

// Contra un PostgreSQL de verdad: la base levantada (docker compose up -d) o DATABASE_URL apuntando a otra.
export default defineConfig({
  test: {
    include: ['pruebas/integracion/**/*.test.ts'],
    globalSetup: './pruebas/integracion/preparar-base.ts',
    testTimeout: 15_000,
  },
});
