import { defineConfig } from 'drizzle-kit';

export default defineConfig({ dialect: 'postgresql', schema: './src/compartido/registro/esquema.ts', out: './src/compartido/registro/migraciones' });
