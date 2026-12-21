import { fileURLToPath } from 'node:url';

export const migraciones = { nombre: 'pagos', carpeta: fileURLToPath(new URL('../migraciones', import.meta.url)) };
