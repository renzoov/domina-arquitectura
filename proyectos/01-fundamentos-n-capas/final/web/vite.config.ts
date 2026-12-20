import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // En desarrollo, /api va a la API de Pedidos. Para el navegador todo sale del mismo origen: no hace falta CORS.
    proxy: { '/api': { target: 'http://localhost:3000', rewrite: (ruta) => ruta.replace(/^\/api/, '') } },
  },
});
