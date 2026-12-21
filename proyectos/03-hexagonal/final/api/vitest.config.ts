import { defineConfig } from 'vitest/config';

// Pruebas rápidas: la aplicación por sus puertos y los adaptadores que no necesitan base de datos.
export default defineConfig({
  test: {
    include: ['src/**/*.test.ts', 'pruebas/**/*.test.ts'],
    exclude: ['pruebas/integracion/**'],
  },
});
