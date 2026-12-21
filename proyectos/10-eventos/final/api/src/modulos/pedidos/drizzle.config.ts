import { defineConfig } from 'drizzle-kit';

// Las tablas y las migraciones de este módulo, y de ningún otro. Se generan con «pnpm db:generar».
export default defineConfig({
  dialect: 'postgresql',
  schema: ['./src/modulos/pedidos/interno/infraestructura/esquema.ts', './src/modulos/pedidos/interno/lectura/esquema.ts'],
  out: './src/modulos/pedidos/migraciones',
});
