import { defineConfig } from 'vitest/config';

// Lo mismo, con los mensajes por un RabbitMQ de verdad.
export default defineConfig({
  test: { include: ['pruebas/servicios/*.test.ts'], globalSetup: './pruebas/preparar-bases.ts', fileParallelism: false, testTimeout: 20_000 },
});
