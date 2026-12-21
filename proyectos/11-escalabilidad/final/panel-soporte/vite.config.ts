import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5176,
    // En desarrollo, /api va a la API de Pedidos (que también monta sus rutas en /api).
    // Para el navegador todo sale del mismo origen: no hace falta CORS.
    proxy: { '/api': process.env.API_URL ?? 'http://localhost:3000' },
  },
});
