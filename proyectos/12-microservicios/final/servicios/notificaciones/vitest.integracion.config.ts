import { defineConfig } from 'vitest/config';

// Este servicio solo, con su PostgreSQL de verdad. Lo que está fuera se reemplaza.
export default defineConfig({ test: { include: ['pruebas/**/*.test.ts'], fileParallelism: false, testTimeout: 15_000 } });
