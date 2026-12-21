import type { Bus } from './bus';
import type { BaseDeDatos } from './db';
import type { Reloj } from './reloj';

export interface Log { info(datos: object, mensaje: string): void; error(datos: object, mensaje: string): void }
/** Lo que necesita cualquier servicio. Cada uno le suma lo suyo. */
export interface Deps { db: BaseDeDatos; bus: Bus; reloj: Reloj; log: Log }
