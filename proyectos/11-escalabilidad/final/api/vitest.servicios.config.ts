import { defineConfig } from 'vitest/config';

// Contra RabbitMQ, Valkey y PostgreSQL de verdad: docker compose up -d
export default defineConfig({
  test: { include: ['pruebas/servicios/**/*.test.ts'], globalSetup: './pruebas/preparar-base.ts', fileParallelism: false, testTimeout: 20_000 },
});
