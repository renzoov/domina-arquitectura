import { defineConfig } from 'vitest/config';

// Pruebas rápidas: reglas y servicios, sin base de datos.
export default defineConfig({
  test: { include: ['pruebas/**/*.test.ts'], exclude: ['pruebas/integracion/**'] },
});
