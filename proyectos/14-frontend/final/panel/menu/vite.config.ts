import { defineConfig } from 'vite';

// Se publica solo: un entrada.js que cualquiera puede cargar con import(). Trae su propia copia de React.
export default defineConfig(({ command }) => ({
  define: command === 'build' ? { 'process.env.NODE_ENV': '"production"' } : {},
  build: { lib: { entry: 'src/entrada.tsx', formats: ['es'], fileName: 'entrada' } },
  server: { cors: true },
  // El archivo de entrada siempre se llama igual: el navegador tiene que preguntar si cambió.
  preview: { cors: true, headers: { 'cache-control': 'no-cache' } },
}));
