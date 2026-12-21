import { defineConfig } from 'vitest/config';

// Lo que se prueba sin base de datos: el modelo de Pedidos y la capa anticorrupción de Pagos.
export default defineConfig({ test: { include: ['src/**/*.test.ts'] } });
