import { defineConfig } from 'vitest/config';

// Cada rebanada, de punta a punta: entra por el endpoint y llega a un PostgreSQL de verdad.
// Necesita la base levantada (docker compose up -d) o DATABASE_URL apuntando a otra.
export default defineConfig({
  test: {
    include: ['src/funcionalidades/**/*.test.ts'],
    globalSetup: './pruebas/preparar-base.ts',
    testTimeout: 15_000,
  },
});
