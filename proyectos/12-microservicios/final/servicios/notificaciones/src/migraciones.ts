import { fileURLToPath } from 'node:url';

export const migraciones = { nombre: 'notificaciones', carpeta: fileURLToPath(new URL('../migraciones', import.meta.url)) };
