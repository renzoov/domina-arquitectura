import { defineConfig } from 'vitest/config';

// Los servicios juntos en un proceso, cada uno con su base. Necesita un PostgreSQL (docker compose up -d db) o DATABASE_URL.
export default defineConfig({
  test: { include: ['pruebas/*.test.ts'], globalSetup: './pruebas/preparar-bases.ts', fileParallelism: false, testTimeout: 15_000 },
});
