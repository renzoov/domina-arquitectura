import { fileURLToPath } from 'node:url';

export const migraciones = { nombre: 'reparto', carpeta: fileURLToPath(new URL('../migraciones', import.meta.url)) };
