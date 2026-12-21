import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { proxy } from '../vite.proxy';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5175,
    proxy,
  },
});
