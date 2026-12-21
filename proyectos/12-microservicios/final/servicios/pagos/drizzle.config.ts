import { defineConfig } from 'drizzle-kit';

export default defineConfig({ dialect: 'postgresql', schema: ['./src/infraestructura/esquema.ts', './src/lectura/esquema.ts'], out: './migraciones' });
