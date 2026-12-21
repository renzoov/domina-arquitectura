import { defineConfig } from 'vitest/config';

// Pruebas rápidas: entidades, casos de uso con dobles en memoria y adaptadores HTTP. Sin base de datos.
export default defineConfig({
  test: {
    include: ['src/**/*.test.ts', 'pruebas/**/*.test.ts'],
    exclude: ['src/adaptadores/postgres/**', 'pruebas/integracion/**'],
  },
});
