import { defineConfig } from 'vitest/config';

// El sistema entero contra un PostgreSQL de verdad, con los eventos repartidos entre contextos.
// Necesita la base levantada (docker compose up -d) o DATABASE_URL apuntando a otra.
export default defineConfig({
  test: {
    include: ['pruebas/**/*.test.ts'],
    globalSetup: './pruebas/preparar-base.ts',
    fileParallelism: false,        // todos comparten la bandeja de salida
    testTimeout: 15_000,
  },
});
