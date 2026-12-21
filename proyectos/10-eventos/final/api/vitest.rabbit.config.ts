import { defineConfig } from 'vitest/config';

// Contra un RabbitMQ y un PostgreSQL de verdad: docker compose up -d
export default defineConfig({
  test: { include: ['pruebas/rabbit/**/*.test.ts'], globalSetup: './pruebas/preparar-base.ts', fileParallelism: false, testTimeout: 20_000 },
});
