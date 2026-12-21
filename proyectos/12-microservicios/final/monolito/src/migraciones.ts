import { fileURLToPath } from 'node:url';

export const MODULOS = ['menu', 'pedidos', 'cocina'] as const;
/** Dónde están las tablas y las migraciones de cada módulo. */
export const migraciones = MODULOS.map((nombre) => ({ nombre, carpeta: fileURLToPath(new URL(`./modulos/${nombre}/migraciones`, import.meta.url)) }));
