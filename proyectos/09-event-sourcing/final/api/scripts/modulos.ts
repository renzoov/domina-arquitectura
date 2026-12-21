export const MODULOS = ['menu', 'pedidos', 'pagos', 'cocina', 'reparto', 'notificaciones'] as const;
/** Dónde están las tablas y las migraciones de cada esquema. */
export const ESQUEMAS = [{ nombre: 'registro', carpeta: 'src/compartido/registro' }, ...MODULOS.map((nombre) => ({ nombre, carpeta: `src/modulos/${nombre}` }))];
