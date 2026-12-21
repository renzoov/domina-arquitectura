import type { Db } from './db';
import type { Reloj } from './reloj';

export interface Log { info(datos: object, mensaje: string): void; warn(datos: object, mensaje: string): void }
/** Lo que reciben todos los contextos. Cada uno le suma lo suyo. */
export interface Deps { db: Db; reloj: Reloj; log: Log }
