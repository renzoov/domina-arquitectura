import { defineConfig } from 'vitest/config';

// Contra un RabbitMQ de verdad: docker compose up -d rabbit
export default defineConfig({ test: { include: ['pruebas/**/*.test.ts'], fileParallelism: false, testTimeout: 20_000 } });
