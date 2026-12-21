import { defineConfig } from 'vitest/config';

// Lo que se prueba sin base de datos ni broker.
export default defineConfig({ test: { include: ['src/**/*.test.ts'] } });
