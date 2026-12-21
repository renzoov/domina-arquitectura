import { defineConfig } from 'drizzle-kit';

// Las tablas y las migraciones de este módulo, y de ningún otro. Se generan con «pnpm db:generar».
export default defineConfig({
  dialect: 'postgresql',
  schema: ['./src/modulos/cocina/interno/esquema.ts', './src/modulos/cocina/interno/lectura/esquema.ts'],
  out: './src/modulos/cocina/migraciones',
});
