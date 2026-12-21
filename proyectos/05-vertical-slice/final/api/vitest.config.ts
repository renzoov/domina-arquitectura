import { defineConfig } from 'vitest/config';

// Lo que se prueba sin base de datos: las reglas del dominio y el pipeline.
export default defineConfig({ test: { include: ['src/{dominio,infraestructura}/**/*.test.ts'] } });
