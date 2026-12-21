import { defineConfig } from 'vitest/config';

// Contra un Valkey de verdad: docker run -p 6379:6379 valkey/valkey:8
export default defineConfig({ test: { include: ['pruebas/servicios/**/*.test.ts'], fileParallelism: false, testTimeout: 20_000 } });
