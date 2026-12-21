import { defineConfig } from 'drizzle-kit';

// Las tablas y las migraciones de este módulo, y de ningún otro. Se generan con «pnpm db:generar».
// #region config
export default defineConfig({
  dialect: 'postgresql',
  schema: ['./src/modulos/pagos/interno/infraestructura/esquema.ts', './src/modulos/pagos/interno/lectura/esquema.ts'],
  out: './src/modulos/pagos/migraciones',
});
// #endregion config
