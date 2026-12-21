import { defineConfig } from 'vitest/config';

// Pruebas rápidas del borde: la traducción, sin base de datos. Las reglas se prueban en packages/nucleo.
export default defineConfig({
  test: {
    include: ['src/**/*.test.ts', 'pruebas/**/*.test.ts'],
    exclude: ['pruebas/integracion/**'],
  },
});
