import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

const a = (puerto: number, prefijo: string) => ({ target: `http://localhost:${puerto}`, rewrite: (ruta: string) => ruta.replace(prefijo, '') });
const proxy = { '/api/menu': a(4001, '/api/menu'), '/api/pedidos': a(4002, '/api/pedidos'), '/api/reparto': a(4003, '/api/reparto') };
export default defineConfig({ plugins: [react()], server: { proxy }, preview: { proxy } });
